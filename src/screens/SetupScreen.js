import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  TextInput, Switch, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, DIFF_CONFIG, MODE_CONFIG } from '../constants/theme';
import { WORD_CATEGORIES_PT } from '../data/words';
import { TRIVIA_CATEGORIES } from '../data/trivia';

const MODES = ['solo', 'timeattack', 'battle', 'survival', 'progressivo'];
const DIFFS = ['facil', 'medio', 'dificil', 'expert'];
const ROUND_OPTIONS = [5, 10, 15];

// Cor de destaque por modo de jogo
const MODE_COLORS = {
  solo:        colors.blue,
  timeattack:  colors.orange,
  battle:      colors.purple,
  survival:    colors.red,
  progressivo: colors.green,
};

const GAME_TYPE_CONFIG = {
  spelling: { label: 'SOLETRANDO',    emoji: '🔤', screen: 'Game'     },
  math:     { label: 'MATEMÁTICA',    emoji: '🔢', screen: 'MathGame' },
  trivia:   { label: 'PERGUNTAS & R.', emoji: '❓', screen: 'TriviaGame' },
  hangman:  { label: 'FORCA',         emoji: '🪢', screen: 'Hangman'  },
};

// Categorias para Soletrando + Forca
const SPELLING_CATEGORIES = [
  { key: 'all',      label: '🎲 Todas' },
  ...Object.entries(WORD_CATEGORIES_PT).map(([key, val]) => ({ key, label: val.label })),
];

// Categorias para Trivia
const TRIVIA_CATEGORY_LIST = [
  { key: 'all',       label: '🎲 Todas' },
  ...Object.entries(TRIVIA_CATEGORIES).map(([key, val]) => ({ key, label: val.label })),
];

export default function SetupScreen({ navigation, route }) {
  const gameType = route?.params?.gameType ?? 'spelling';
  const gameTypeCfg = GAME_TYPE_CONFIG[gameType] ?? GAME_TYPE_CONFIG.spelling;

  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('solo');
  const [diff, setDiff] = useState('facil');
  const [rounds, setRounds] = useState(5);
  const [p1Name, setP1Name] = useState('');
  const [p2Name, setP2Name] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lang, setLang] = useState('pt');   // 'pt' | 'en'  (spelling only)

  const [category, setCategory] = useState('all');

  const isBattle       = mode === 'battle';
  const isProgressivo  = mode === 'progressivo';
  const isSpelling     = gameType === 'spelling';
  const isHangman      = gameType === 'hangman';
  const hasCategories  = isSpelling || isHangman;
  const hasTriviaCats  = gameType === 'trivia';

  // No modo progressivo o jogador começa sempre no fácil
  const effectiveDiff = isProgressivo ? 'facil' : diff;

  const handleStart = () => {
    // No modo batalha cada jogador precisa informar o seu nome
    if (isBattle && (!p1Name.trim() || !p2Name.trim())) {
      Alert.alert(
        'Nomes obrigatórios',
        'Cada jogador precisa digitar o seu nome para começar a batalha.'
      );
      return;
    }
    const defaultName1 = lang === 'en' ? 'Player 1' : 'Jogador 1';
    const defaultName2 = lang === 'en' ? 'Player 2' : 'Jogador 2';
    navigation.navigate(gameTypeCfg.screen, {
      mode,
      difficulty: effectiveDiff,
      rounds,
      p1Name: p1Name.trim() || defaultName1,
      p2Name: p2Name.trim() || defaultName2,
      soundEnabled,
      lang: (isSpelling || isHangman) ? lang : 'pt',
      category,
    });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{gameTypeCfg.emoji}  {gameTypeCfg.label}</Text>
        <View style={{ width: 72 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* MODE */}
        <Text style={styles.sectionLabel}>MODO DE JOGO</Text>
        <View style={styles.modeList}>
          {MODES.map(m => {
            const cfg = MODE_CONFIG[m];
            const selected = mode === m;
            const c = MODE_COLORS[m] || colors.orange;
            return (
              <TouchableOpacity
                key={m}
                style={[styles.modeRow, selected && { borderColor: c, backgroundColor: `${c}14` }]}
                onPress={() => setMode(m)}
                activeOpacity={0.8}
              >
                <View style={[styles.modeIconWrap, { backgroundColor: `${c}22`, borderColor: `${c}55` }]}>
                  <Text style={styles.modeRowEmoji}>{cfg.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modeRowName, selected && { color: c }]}>{cfg.label}</Text>
                  <Text style={styles.modeRowDesc}>{cfg.desc}</Text>
                </View>
                <View style={[styles.modeCheck, selected ? { backgroundColor: c, borderColor: c } : { borderColor: colors.border }]}>
                  {selected && <Text style={styles.modeCheckText}>✓</Text>}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* AVISO modo progressivo */}
        {isProgressivo && (
          <View style={styles.progressivoInfo}>
            <Text style={styles.progressivoText}>
              📈 No modo Progressivo você começa no nível <Text style={{ color: colors.green, fontWeight: '900' }}>Fácil</Text> e
              sobe de nível a cada <Text style={{ color: colors.yellow, fontWeight: '900' }}>5 acertos</Text> seguidos.
              A dificuldade aumenta até o Expert!
            </Text>
          </View>
        )}

        {/* DIFFICULTY */}
        {!isProgressivo && <Text style={styles.sectionLabel}>DIFICULDADE</Text>}
        {!isProgressivo && (
          <View style={styles.diffGrid}>
            {DIFFS.map(d => {
              const cfg = DIFF_CONFIG[d];
              const selected = diff === d;
              return (
                <TouchableOpacity
                  key={d}
                  style={[styles.diffBtn, selected && { borderColor: cfg.color, backgroundColor: `${cfg.color}18` }]}
                  onPress={() => setDiff(d)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.diffLabel, selected && { color: cfg.color }]}>
                    {cfg.emoji} {cfg.label}
                  </Text>
                  <Text style={styles.diffStars}>{cfg.stars}</Text>
                  <Text style={styles.diffInfo}>{cfg.answerTime}s · max {cfg.maxListens === 99 ? '∞' : cfg.maxListens}x</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ROUNDS (battle only) */}
        {isBattle && (
          <>
            <Text style={styles.sectionLabel}>NÚMERO DE RODADAS</Text>
            <View style={styles.roundsRow}>
              {ROUND_OPTIONS.map(r => (
                <TouchableOpacity
                  key={r}
                  style={[styles.roundBtn, rounds === r && styles.roundBtnSelected]}
                  onPress={() => setRounds(r)}
                >
                  <Text style={[styles.roundBtnText, rounds === r && { color: colors.green }]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* PLAYER NAMES (battle only) */}
        {isBattle && (
          <>
            <Text style={styles.sectionLabel}>NOMES DOS JOGADORES</Text>
            <View style={styles.namesCard}>
              <TextInput
                style={styles.nameInput}
                placeholder="Jogador 1"
                placeholderTextColor={colors.muted}
                value={p1Name}
                onChangeText={setP1Name}
                autoCorrect={false}
                autoCapitalize="words"
                maxLength={20}
              />
              <TextInput
                style={styles.nameInput}
                placeholder="Jogador 2"
                placeholderTextColor={colors.muted}
                value={p2Name}
                onChangeText={setP2Name}
                autoCorrect={false}
                autoCapitalize="words"
                maxLength={20}
              />
            </View>
          </>
        )}

        {/* CATEGORIES — spelling e hangman */}
        {hasCategories && lang === 'pt' && (
          <>
            <Text style={styles.sectionLabel}>TEMA DAS PALAVRAS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
              {SPELLING_CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.catBtn, category === cat.key && styles.catBtnSelected]}
                  onPress={() => setCategory(cat.key)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.catLabel, category === cat.key && { color: colors.purple }]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {/* CATEGORIES — trivia */}
        {hasTriviaCats && (
          <>
            <Text style={styles.sectionLabel}>TEMA DAS PERGUNTAS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
              {TRIVIA_CATEGORY_LIST.map(cat => (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.catBtn, category === cat.key && styles.catBtnSelected]}
                  onPress={() => setCategory(cat.key)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.catLabel, category === cat.key && { color: colors.purple }]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {/* LANGUAGE — spelling only */}
        {isSpelling && (
          <>
            <Text style={styles.sectionLabel}>IDIOMA DAS PALAVRAS</Text>
            <View style={styles.langRow}>
              <TouchableOpacity
                style={[styles.langBtn, lang === 'pt' && styles.langBtnSelected]}
                onPress={() => setLang('pt')}
                activeOpacity={0.75}
              >
                <Text style={styles.langFlag}>🇧🇷</Text>
                <Text style={[styles.langLabel, lang === 'pt' && { color: colors.green }]}>Português</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langBtn, lang === 'en' && styles.langBtnSelected]}
                onPress={() => setLang('en')}
                activeOpacity={0.75}
              >
                <Text style={styles.langFlag}>🇺🇸</Text>
                <Text style={[styles.langLabel, lang === 'en' && { color: colors.blue }]}>English</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* OPTIONS */}
        <Text style={styles.sectionLabel}>OPÇÕES</Text>
        <View style={styles.optCard}>
          <View style={styles.optRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.optLabel}>🔊 Sons e Háptico</Text>
              <Text style={styles.optDesc}>Vibração e feedback sonoro</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: colors.bg3, true: colors.green }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* INFO CARD */}
        {gameType === 'spelling' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>🎙 Como funciona</Text>
            <Text style={styles.infoText}>
              A palavra é <Text style={{ color: colors.yellow, fontWeight: '700' }}>falada em voz alta</Text> pelo dispositivo — nunca exibida na tela.{'\n'}
              Ouça, pense e soletre!
            </Text>
          </View>
        )}
        {gameType === 'math' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>🔢 Como funciona</Text>
            <Text style={styles.infoText}>
              Uma expressão matemática é <Text style={{ color: colors.yellow, fontWeight: '700' }}>exibida e falada</Text> em voz alta.{'\n'}
              Digite o resultado e confirme!
            </Text>
          </View>
        )}
        {gameType === 'trivia' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>❓ Como funciona</Text>
            <Text style={styles.infoText}>
              Uma pergunta de cultura geral é <Text style={{ color: colors.yellow, fontWeight: '700' }}>exibida e falada</Text> em voz alta.{'\n'}
              Digite a resposta e confirme!
            </Text>
          </View>
        )}
        {gameType === 'hangman' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>🪢 Como funciona</Text>
            <Text style={styles.infoText}>
              Uma palavra secreta é sorteada. Você tem <Text style={{ color: colors.red, fontWeight: '700' }}>6 chances</Text> de errar.{'\n'}
              Toque nas letras para adivinhar — uma de cada vez!
            </Text>
          </View>
        )}

        {/* START */}
        <TouchableOpacity style={styles.startBtn} onPress={handleStart} activeOpacity={0.85}>
          <Text style={styles.startBtnText}>▶  Começar!</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 16,
    paddingTop: 12, paddingBottom: 8,
  },
  backBtn: { backgroundColor: colors.bg2, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border },
  backBtnText: { color: colors.muted, fontWeight: '600', fontSize: 14 },
  headerTitle: { color: colors.yellow, fontWeight: '900', fontSize: 16, letterSpacing: 1 },

  scroll: { padding: 16, paddingBottom: 40 },
  sectionLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 10, marginTop: 20, textTransform: 'uppercase' },

  // Mode list (full-width rows)
  modeList: { gap: 10 },
  modeRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.bg2, borderRadius: 14,
    borderWidth: 2, borderColor: colors.border, padding: 14,
  },
  modeIconWrap: {
    width: 46, height: 46, borderRadius: 12, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  modeRowEmoji: { fontSize: 24 },
  modeRowName: { color: colors.text, fontWeight: '800', fontSize: 15 },
  modeRowDesc: { color: colors.muted, fontSize: 12, marginTop: 2, lineHeight: 16 },
  modeCheck: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  modeCheckText: { color: '#111', fontWeight: '900', fontSize: 14 },

  // Diff grid
  diffGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  diffBtn: {
    width: '47.5%', backgroundColor: colors.bg2, borderRadius: 12,
    borderWidth: 2, borderColor: colors.border, padding: 14, alignItems: 'center',
  },
  diffLabel: { color: colors.text, fontWeight: '800', fontSize: 14 },
  diffStars: { color: colors.muted, fontSize: 13, marginTop: 3 },
  diffInfo:  { color: colors.muted, fontSize: 11, marginTop: 3 },

  // Rounds
  roundsRow: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  roundBtn: { paddingVertical: 10, paddingHorizontal: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.bg2 },
  roundBtnSelected: { borderColor: colors.green },
  roundBtnText: { color: colors.text, fontWeight: '800', fontSize: 16 },

  // Player names
  namesCard: { backgroundColor: colors.bg2, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 10 },
  nameInput: { backgroundColor: colors.bg3, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: 12, color: colors.text, fontSize: 15 },

  // Options
  optCard: { backgroundColor: colors.bg2, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 16 },
  optRow:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  optLabel: { color: colors.text, fontWeight: '700', fontSize: 14 },
  optDesc:  { color: colors.muted, fontSize: 12, marginTop: 2 },

  // Language
  langRow: { flexDirection: 'row', gap: 12 },
  langBtn: {
    flex: 1, backgroundColor: colors.bg2, borderRadius: 14,
    borderWidth: 2, borderColor: colors.border,
    paddingVertical: 14, alignItems: 'center', gap: 6,
  },
  langBtnSelected: { borderColor: colors.green },
  langFlag: { fontSize: 28 },
  langLabel: { color: colors.text, fontWeight: '800', fontSize: 14 },

  // Info
  infoCard: { backgroundColor: 'rgba(255,209,102,0.08)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,209,102,0.3)', padding: 16, marginTop: 20 },
  infoTitle: { color: colors.yellow, fontWeight: '800', fontSize: 14, marginBottom: 6 },
  infoText:  { color: colors.muted, fontSize: 13, lineHeight: 20 },

  // Modo Progressivo
  progressivoInfo: { backgroundColor: 'rgba(6,214,160,0.08)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(6,214,160,0.3)', padding: 16, marginTop: 12 },
  progressivoText: { color: colors.muted, fontSize: 13, lineHeight: 20 },

  // Categorias (scroll horizontal)
  catRow: { paddingVertical: 4, gap: 8, paddingHorizontal: 2 },
  catBtn: {
    backgroundColor: colors.bg2, borderRadius: 20, borderWidth: 1.5, borderColor: colors.border,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  catBtnSelected: { borderColor: colors.purple, backgroundColor: 'rgba(200,96,224,0.12)' },
  catLabel: { color: colors.text, fontWeight: '700', fontSize: 13 },

  // Start
  startBtn: {
    marginTop: 24, backgroundColor: colors.red, paddingVertical: 17, borderRadius: 16,
    alignItems: 'center', shadowColor: colors.red, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  startBtnText: { color: '#fff', fontWeight: '900', fontSize: 18, letterSpacing: 0.5 },
});
