import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Alert, StatusBar, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { getLeaderboard, clearLeaderboard } from '../utils/storage';

const MEDAL = ['🥇', '🥈', '🥉'];
const MODE_LABEL = { solo: 'Solo', timeattack: 'Time Attack', battle: 'Batalha', survival: 'Survival' };
const DIFF_LABEL  = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', expert: 'Expert' };

// Jogos disponíveis (cor de destaque por jogo)
const GAMES = [
  { key: 'spelling', emoji: '🔤', title: 'Soletrando',     desc: 'Ouça e soletre\npalavras em voz alta', color: colors.red    },
  { key: 'math',     emoji: '🔢', title: 'Matemática',     desc: 'Resolva expressões\nnuméricas',         color: colors.yellow },
  { key: 'trivia',   emoji: '❓', title: 'Perguntas & R.', desc: 'Teste seus\nconhecimentos gerais',     color: colors.blue   },
  { key: 'hangman',  emoji: '🪢', title: 'Forca',          desc: 'Adivinhe a palavra\nletra por letra',  color: colors.purple },
];

export default function MenuScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [showLb, setShowLb] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const [lb, setLb] = useState([]);

  // Logo pulse animation (useRef para não recriar o valor a cada render)
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 1300, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 1300, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const openLeaderboard = async () => {
    const data = await getLeaderboard();
    setLb(data);
    setShowLb(true);
  };

  const handleClearLb = () => {
    Alert.alert('Limpar Ranking', 'Tem certeza? Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: async () => { await clearLeaderboard(); setLb([]); } },
    ]);
  };

  if (showLb) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => setShowLb(false)} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.pageTitle}>🏆 Ranking</Text>
          <View style={{ width: 72 }} />
        </View>
        <ScrollView style={styles.lbScroll} showsVerticalScrollIndicator={false}>
          {lb.length === 0 ? (
            <Text style={styles.emptyText}>Nenhuma pontuação ainda.{'\n'}Jogue e entre para o ranking!</Text>
          ) : lb.map((e, i) => (
            <View key={i} style={styles.lbRow}>
              <Text style={[styles.lbMedal, i < 3 && { fontSize: 22 }]}>
                {i < 3 ? MEDAL[i] : `${i + 1}.`}
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.lbName}>{e.name}</Text>
                <Text style={styles.lbMeta}>{MODE_LABEL[e.mode]} · {DIFF_LABEL[e.difficulty]} · {e.date}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.lbScore}>{e.score} pts</Text>
                <Text style={styles.lbMeta}>{e.correct} acertos</Text>
              </View>
            </View>
          ))}
          <TouchableOpacity onPress={handleClearLb} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>🗑  Limpar Ranking</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (showHow) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => setShowHow(false)} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.pageTitle}>❓ Como Jogar o GênioQuiz</Text>
          <View style={{ width: 72 }} />
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
          {[
            { title: '🎯 Objetivo', text: 'Teste seus conhecimentos em 4 modos: soletre palavras ditadas, resolva expressões matemáticas, responda perguntas de cultura geral ou adivinhe a palavra secreta na forca — antes que o tempo acabe!' },
            { title: '🕹 Os 4 jogos', text: '🔤 Soletrando — Ouça a palavra e escreva corretamente\n🔢 Matemática — Resolva a expressão numérica ditada\n❓ Perguntas & R. — Responda perguntas de cultura geral\n🪢 Forca — Descubra a palavra letra por letra' },
            { title: '🎮 Modos de jogo', text: '🧠 Solo — Pratique sem pressão de tempo total\n⚡ Time Attack — 60s, máximo de acertos\n⚔️ Batalha — 2 jogadores se revezando\n💀 Sobrevivência — Erre 3x e acabou\n📈 Progressivo — Nível sobe a cada 5 acertos' },
            { title: '🔊 Ouvir novamente', text: 'Nos modos Soletrando e Matemática você pode reouvir a questão. Quantas vezes depende da dificuldade:\n🌱 Fácil: sem limite\n🔥 Médio: 3x\n💪 Difícil: 2x\n🎓 Expert: 1x (só uma chance!)' },
            { title: '💡 Dicas & Pontos', text: 'Você tem 3 dicas por partida no Soletrando — cada dica revela a próxima letra.\n\nQuestões mais difíceis valem mais pontos.\nResposta rápida dá bônus extra de velocidade.' },
          ].map((section, i) => (
            <View key={i} style={styles.howSection}>
              <Text style={styles.howTitle}>{section.title}</Text>
              <Text style={styles.howText}>{section.text}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  const ACTIONS = [
    { icon: '🏆', label: 'Ranking',    onPress: openLeaderboard },
    { icon: '🎖', label: 'Conquistas', onPress: () => navigation.navigate('Achievements') },
    { icon: '❓', label: 'Como Jogar', onPress: () => setShowHow(true) },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <ScrollView
        style={styles.homeScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.home,
          { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24 },
        ]}
      >
        {/* Hero / Logo */}
        <Animated.View style={[styles.logoBadge, { transform: [{ scale: pulse }] }]}>
          <Text style={styles.logoBadgeIcon}>🧠</Text>
        </Animated.View>
        <Text style={styles.logo}>GÊNIOQUIZ</Text>
        <Text style={styles.logoSub}>SOLETRE · CALCULE · RESPONDA</Text>
        <View style={styles.taglinePill}>
          <Text style={styles.taglineText}>Pense • Responda • Vença</Text>
        </View>

        {/* Game type selection */}
        <Text style={styles.sectionLabel}>ESCOLHA O JOGO</Text>
        <View style={styles.gameGrid}>
          {GAMES.map(g => (
            <TouchableOpacity
              key={g.key}
              style={[styles.gameCard, { borderColor: `${g.color}55` }]}
              onPress={() => navigation.navigate('Setup', { gameType: g.key })}
              activeOpacity={0.82}
            >
              <View style={[styles.gameIconCircle, { backgroundColor: `${g.color}1f`, borderColor: `${g.color}66` }]}>
                <Text style={styles.gameCardEmoji}>{g.emoji}</Text>
              </View>
              <Text style={styles.gameCardTitle}>{g.title}</Text>
              <Text style={styles.gameCardDesc}>{g.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Secondary actions */}
        <View style={styles.actionRow}>
          {ACTIONS.map(a => (
            <TouchableOpacity
              key={a.label}
              style={styles.actionBtn}
              onPress={a.onPress}
              activeOpacity={0.85}
            >
              <Text style={styles.actionIcon}>{a.icon}</Text>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.footer}>Exercite sua mente! 🧠🇧🇷</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  backBtn: {
    backgroundColor: colors.bg3,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backBtnText: { color: colors.muted, fontWeight: '600', fontSize: 14 },
  pageTitle: { color: colors.yellow, fontWeight: '800', fontSize: 17 },

  // Home container (scroll)
  root: { flex: 1, backgroundColor: colors.bg },
  homeScroll: { flex: 1, width: '100%' },
  home: { alignItems: 'center', paddingHorizontal: 24, flexGrow: 1, justifyContent: 'center' },

  // Logo / hero
  logoBadge: {
    width: 78, height: 78, borderRadius: 24,
    backgroundColor: colors.bg2, borderWidth: 2, borderColor: 'rgba(255,209,102,0.5)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
    shadowColor: colors.yellow, shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 0 }, elevation: 8,
  },
  logoBadgeIcon: { fontSize: 40 },
  logo: {
    fontSize: 44,
    fontWeight: '900',
    color: colors.yellow,
    letterSpacing: -1,
    textShadowColor: 'rgba(255,209,102,0.4)',
    textShadowRadius: 20,
    textShadowOffset: { width: 0, height: 0 },
  },
  logoSub: { color: colors.muted, fontSize: 12, letterSpacing: 3, marginTop: 4 },
  taglinePill: {
    backgroundColor: 'rgba(244,162,97,0.12)', borderWidth: 1, borderColor: 'rgba(244,162,97,0.35)',
    borderRadius: 20, paddingVertical: 6, paddingHorizontal: 16, marginTop: 14,
  },
  taglineText: { color: colors.orange, fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },

  // Game type selection
  sectionLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 2, marginTop: 28, marginBottom: 14, textTransform: 'uppercase' },
  gameGrid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%', maxWidth: 400, gap: 12, justifyContent: 'center' },
  gameCard: {
    width: '47%', backgroundColor: colors.bg2, borderRadius: 18, borderWidth: 1.5,
    padding: 16, alignItems: 'center', gap: 8, minHeight: 138, justifyContent: 'center',
  },
  gameIconCircle: {
    width: 54, height: 54, borderRadius: 27, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  gameCardEmoji:    { fontSize: 28 },
  gameCardTitle:    { color: colors.text, fontWeight: '800', fontSize: 14, textAlign: 'center' },
  gameCardDesc:     { color: colors.muted, fontSize: 11, textAlign: 'center', lineHeight: 15 },

  // Secondary actions (linha compacta)
  actionRow: { flexDirection: 'row', width: '100%', maxWidth: 400, gap: 10, marginTop: 22 },
  actionBtn: {
    flex: 1, backgroundColor: colors.bg2, borderWidth: 1.5, borderColor: colors.border,
    borderRadius: 14, paddingVertical: 14, alignItems: 'center', gap: 6,
  },
  actionIcon: { fontSize: 22 },
  actionLabel: { color: colors.text, fontWeight: '700', fontSize: 12 },

  footer: { color: colors.muted, fontSize: 13, marginTop: 30 },

  // Leaderboard
  lbScroll: { width: '100%', flex: 1 },
  lbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  lbMedal: { width: 32, textAlign: 'center', fontSize: 16, color: colors.muted, fontWeight: '700' },
  lbName:  { color: colors.text, fontWeight: '700', fontSize: 15 },
  lbMeta:  { color: colors.muted, fontSize: 12, marginTop: 2 },
  lbScore: { color: colors.yellow, fontWeight: '800', fontSize: 16 },
  emptyText: { color: colors.muted, textAlign: 'center', padding: 40, fontSize: 15, lineHeight: 24 },
  clearBtn: { margin: 20, padding: 14, alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.red },
  clearBtnText: { color: colors.red, fontWeight: '700', fontSize: 14 },

  // How to play
  howSection: { marginBottom: 24 },
  howTitle:   { color: colors.yellow, fontWeight: '800', fontSize: 15, marginBottom: 8 },
  howText:    { color: colors.muted, fontSize: 14, lineHeight: 22 },
});
