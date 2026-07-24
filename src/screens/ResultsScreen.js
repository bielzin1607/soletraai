import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Alert, TextInput, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { saveScore } from '../utils/storage';
import { RARITY_COLOR } from '../data/achievements';

const MODE_LABEL = { solo: 'Solo', timeattack: 'Time Attack', battle: 'Batalha', survival: 'Survival', progressivo: 'Progressivo' };
const DIFF_LABEL  = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', expert: 'Expert' };

// ── Animated score counter ────────────────────────────────────────────────────
function AnimatedScore({ target }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: target,
      duration: Math.min(1200, target * 8),
      useNativeDriver: false,
    }).start();
    const id = anim.addListener(({ value }) => setDisplay(Math.floor(value)));
    return () => anim.removeListener(id);
  }, [target]);

  return (
    <Text style={s.heroScore}>{display}</Text>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function ResultsScreen({ navigation, route }) {
  const {
    mode, difficulty, gameType = 'spelling',
    score = 0, p1Score = 0, p2Score = 0,
    p1Name = 'Jogador 1', p2Name = 'Jogador 2',
    correctCount = 0, wrongCount = 0, skipCount = 0,
    maxCombo = 0, round = 1,
    newAchievements = [],
  } = route.params;

  const insets  = useSafeAreaInsets();
  const isBattle = mode === 'battle';
  const [saved, setSaved] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);

  const accuracy = (correctCount + wrongCount) > 0
    ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
    : 0;

  // Stagger animations for stat rows
  const statAnims = useRef(Array.from({ length: 8 }, () => new Animated.Value(0))).current;
  // Animations for achievement cards
  const achAnims  = useRef(newAchievements.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Stagger stats entrance
    Animated.stagger(55,
      statAnims.map(a =>
        Animated.spring(a, { toValue: 1, tension: 90, friction: 9, useNativeDriver: true })
      )
    ).start();

    // Achievement cards pop in after stats
    if (achAnims.length > 0) {
      setTimeout(() => {
        Animated.stagger(120,
          achAnims.map(a =>
            Animated.spring(a, { toValue: 1, tension: 80, friction: 7, useNativeDriver: true })
          )
        ).start();
      }, 450);
    }

    if (isBattle) {
      // Batalha: pré-preenche com o vencedor para salvar no ranking
      const w = p1Score > p2Score ? p1Name : p2Score > p1Score ? p2Name : null;
      if (w) { setPlayerName(w); setShowNameInput(true); }
    } else if (score > 0) {
      setShowNameInput(true);
    }
  }, []);

  const winner = isBattle
    ? p1Score > p2Score ? p1Name : p2Score > p1Score ? p2Name : null
    : null;
  const isDraw = isBattle && p1Score === p2Score;

  const handleSave = async () => {
    if (!playerName.trim()) { Alert.alert('Nome inválido', 'Digite o nome para salvar.'); return; }
    // Em batalha grava a pontuação do vencedor; nos demais, a pontuação do jogador
    const finalScore = isBattle ? Math.max(p1Score, p2Score) : score;
    await saveScore({ name: playerName, score: finalScore, correct: correctCount, mode, difficulty });
    setSaved(true);
    setShowNameInput(false);
    Alert.alert('🏆 Salvo!', isBattle
      ? `${playerName.trim()} foi registrado no ranking como vencedor!`
      : 'Sua pontuação foi registrada no ranking.');
  };

  const statsData = [
    { label: '✅ Acertos',      value: correctCount,           color: colors.green  },
    { label: '❌ Erros',        value: wrongCount,             color: colors.red    },
    { label: '⏭ Puladas',      value: skipCount,              color: colors.muted  },
    { label: '🎯 Precisão',    value: `${accuracy}%`,         color: colors.yellow },
    { label: '🔥 Maior Combo', value: maxCombo,               color: colors.orange },
    { label: '📋 Rodadas',     value: round,                  color: colors.text   },
    { label: '📊 Modo',        value: MODE_LABEL[mode],       color: colors.text   },
    { label: '⭐ Dificuldade', value: DIFF_LABEL[difficulty], color: colors.text   },
  ];

  return (
    <View style={[s.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        <Text style={s.title}>RESULTADO</Text>

        {/* BATTLE WINNER */}
        {isBattle && (
          <View style={s.winnerBanner}>
            <Text style={s.winnerIcon}>{isDraw ? '🤝' : '🏆'}</Text>
            <Text style={s.winnerName}>{isDraw ? 'EMPATE!' : `${winner} VENCEU!`}</Text>
            {!isDraw && <Text style={s.winnerScore}>{Math.max(p1Score, p2Score)} pontos</Text>}
          </View>
        )}

        {/* SCORE HERO (não-battle) — contador animado */}
        {!isBattle && (
          <View style={s.heroBox}>
            <Text style={s.heroLabel}>Sua pontuação</Text>
            <AnimatedScore target={score} />
            <Text style={s.heroPts}>pontos</Text>
          </View>
        )}

        {/* BATTLE SCORES */}
        {isBattle && (
          <View style={s.battleRow}>
            <View style={[s.battleBox, { borderColor: colors.blue }]}>
              <Text style={[s.battleName, { color: colors.blue }]}>{p1Name}</Text>
              <Text style={s.battleScore}>{p1Score}</Text>
              <Text style={s.battlePts}>pts</Text>
            </View>
            <Text style={s.vsText}>VS</Text>
            <View style={[s.battleBox, { borderColor: colors.purple }]}>
              <Text style={[s.battleName, { color: colors.purple }]}>{p2Name}</Text>
              <Text style={s.battleScore}>{p2Score}</Text>
              <Text style={s.battlePts}>pts</Text>
            </View>
          </View>
        )}

        {/* STATS com entrada staggered */}
        <View style={s.statsCard}>
          {statsData.map(({ label, value, color }, i) => (
            <Animated.View
              key={label}
              style={[
                s.statRow,
                {
                  opacity: statAnims[i],
                  transform: [{
                    translateX: statAnims[i].interpolate({
                      inputRange: [0, 1], outputRange: [-24, 0],
                    }),
                  }],
                },
              ]}
            >
              <Text style={s.statLabel}>{label}</Text>
              <Text style={[s.statValue, { color }]}>{value}</Text>
            </Animated.View>
          ))}
        </View>

        {/* NOVAS CONQUISTAS */}
        {newAchievements.length > 0 && (
          <View style={s.achSection}>
            <Text style={s.achHeader}>🏆 Conquistas Desbloqueadas!</Text>
            {newAchievements.map((a, i) => {
              const anim  = achAnims[i] ?? new Animated.Value(1);
              const color = RARITY_COLOR[a?.rarity] ?? colors.muted;
              if (!a) return null;
              return (
                <Animated.View
                  key={a.id}
                  style={[
                    s.achCard,
                    { borderColor: color + 'aa', shadowColor: color },
                    {
                      opacity: anim,
                      transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }],
                    },
                  ]}
                >
                  <Text style={s.achIcon}>{a.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.achTitle, { color }]}>{a.title}</Text>
                    <Text style={s.achDesc}>{a.desc}</Text>
                  </View>
                </Animated.View>
              );
            })}
          </View>
        )}

        {/* SALVAR NO RANKING */}
        {showNameInput && !saved && (
          <View style={s.saveCard}>
            <Text style={s.saveTitle}>
              {isBattle ? '🏆 Salvar vencedor no ranking?' : '🏆 Salvar no Ranking?'}
            </Text>
            <TextInput
              style={s.nameInput}
              placeholder={isBattle ? 'Nome do vencedor' : 'Seu nome'}
              placeholderTextColor={colors.muted}
              value={playerName}
              onChangeText={setPlayerName}
              autoCorrect={false}
              autoCapitalize="words"
              maxLength={20}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[s.saveBtn, { flex: 1, backgroundColor: colors.yellow }]} onPress={handleSave}>
                <Text style={[s.saveBtnText, { color: '#111' }]}>Salvar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.saveBtn, { flex: 1, backgroundColor: colors.bg3 }]} onPress={() => setShowNameInput(false)}>
                <Text style={s.saveBtnText}>Pular</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {saved && (
          <View style={s.savedBadge}>
            <Text style={s.savedText}>✅ Pontuação salva no ranking!</Text>
          </View>
        )}

        {/* CTAs */}
        <TouchableOpacity
          style={[s.ctaBtn, s.ctaPrimary]}
          onPress={() => navigation.navigate('Setup', { gameType })}
          activeOpacity={0.85}
        >
          <Text style={s.ctaText}>🔄  Jogar Novamente</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.ctaBtn, s.ctaSecondary]}
          onPress={() => navigation.navigate('Menu')}
          activeOpacity={0.85}
        >
          <Text style={[s.ctaText, { color: colors.text }]}>🏠  Menu Principal</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: colors.bg },
  scroll:  { padding: 20, paddingBottom: 40, alignItems: 'center' },
  title:   { color: colors.yellow, fontSize: 24, fontWeight: '900', letterSpacing: 2, marginBottom: 20 },

  // Winner
  winnerBanner: {
    backgroundColor: 'rgba(255,209,102,0.08)', borderRadius: 18, borderWidth: 2,
    borderColor: colors.yellow, padding: 24, alignItems: 'center', width: '100%', marginBottom: 16,
  },
  winnerIcon:  { fontSize: 48, marginBottom: 8 },
  winnerName:  { color: colors.yellow, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  winnerScore: { color: colors.muted, fontSize: 14, marginTop: 4 },

  // Hero
  heroBox: {
    backgroundColor: colors.bg2, borderRadius: 18, borderWidth: 1.5, borderColor: colors.yellow,
    padding: 28, alignItems: 'center', width: '100%', marginBottom: 16,
  },
  heroLabel: { color: colors.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  heroScore: { color: colors.yellow, fontSize: 60, fontWeight: '900', lineHeight: 70 },
  heroPts:   { color: colors.muted, fontSize: 14 },

  // Battle
  battleRow: { flexDirection: 'row', alignItems: 'center', gap: 16, width: '100%', marginBottom: 16 },
  battleBox: { flex: 1, backgroundColor: colors.bg2, borderRadius: 14, borderWidth: 2, padding: 16, alignItems: 'center' },
  battleName:  { fontWeight: '800', fontSize: 14, marginBottom: 4 },
  battleScore: { color: colors.text, fontSize: 32, fontWeight: '900' },
  battlePts:   { color: colors.muted, fontSize: 12 },
  vsText:      { color: colors.muted, fontWeight: '900', fontSize: 18 },

  // Stats
  statsCard: {
    backgroundColor: colors.bg2, borderRadius: 16, borderWidth: 1, borderColor: colors.border,
    width: '100%', marginBottom: 20, overflow: 'hidden',
  },
  statRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, paddingHorizontal: 18,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  statLabel: { color: colors.muted, fontSize: 14 },
  statValue: { fontWeight: '800', fontSize: 15 },

  // Achievements
  achSection: { width: '100%', marginBottom: 20 },
  achHeader:  { color: colors.yellow, fontWeight: '900', fontSize: 16, marginBottom: 10, textAlign: 'center' },
  achCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.bg2, borderRadius: 14, borderWidth: 2,
    paddingVertical: 12, paddingHorizontal: 14, marginBottom: 8,
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  achIcon:  { fontSize: 30 },
  achTitle: { fontSize: 15, fontWeight: '900' },
  achDesc:  { color: colors.muted, fontSize: 12, marginTop: 2 },

  // Save
  saveCard: {
    backgroundColor: colors.bg2, borderRadius: 16, borderWidth: 1, borderColor: colors.yellow,
    width: '100%', padding: 18, marginBottom: 16, gap: 12,
  },
  saveTitle: { color: colors.yellow, fontWeight: '800', fontSize: 15 },
  nameInput: {
    backgroundColor: colors.bg3, borderRadius: 10, borderWidth: 1, borderColor: colors.border,
    paddingVertical: 12, paddingHorizontal: 14, color: colors.text, fontSize: 15,
  },
  saveBtn:     { paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: colors.text, fontWeight: '700', fontSize: 14 },

  savedBadge: {
    backgroundColor: 'rgba(6,214,160,0.1)', borderRadius: 10, borderWidth: 1, borderColor: colors.green,
    padding: 12, marginBottom: 16, width: '100%', alignItems: 'center',
  },
  savedText: { color: colors.green, fontWeight: '700', fontSize: 14 },

  // CTAs
  ctaBtn:      { width: '100%', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginBottom: 12 },
  ctaPrimary:  { backgroundColor: colors.red, shadowColor: colors.red, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 },
  ctaSecondary: { backgroundColor: colors.bg2, borderWidth: 1.5, borderColor: colors.border },
  ctaText:     { color: '#fff', fontWeight: '800', fontSize: 16 },
});
