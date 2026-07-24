import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line } from 'react-native-svg';
import { colors, DIFF_CONFIG } from '../constants/theme';
import { pickWord } from '../data/words';
import { stopSpeech, speakPhrase, speakSuccess } from '../utils/speech';
import CustomKeyboard from '../components/CustomKeyboard';
import AchievementToast from '../components/AchievementToast';
import useGameAchievements from '../hooks/useGameAchievements';

const MAX_WRONG = 6;

// Remove acentos de um caractere/string e retorna minúsculo
function stripAccents(str) {
  return str.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Um slot no display: revela se a letra base foi adivinhada
function isRevealed(displayChar, guessed) {
  if (displayChar === ' ' || displayChar === '-') return true;
  return guessed.has(stripAccents(displayChar));
}

// ── Figura da Forca (SVG) ────────────────────────────────────────────────────
function HangmanFigure({ wrongCount }) {
  const show = (n) => wrongCount >= n;
  const bodyColor = wrongCount >= MAX_WRONG ? colors.red : colors.orange;
  return (
    <Svg width={160} height={170} viewBox="0 0 160 170">
      {/* Estrutura da forca */}
      <Line x1={15} y1={158} x2={145} y2={158} stroke={colors.border} strokeWidth={4} strokeLinecap="round" />
      <Line x1={45} y1={158} x2={45} y2={12}  stroke={colors.border} strokeWidth={4} strokeLinecap="round" />
      <Line x1={45} y1={12}  x2={112} y2={12}  stroke={colors.border} strokeWidth={4} strokeLinecap="round" />
      <Line x1={112} y1={12}  x2={112} y2={35}  stroke={colors.border} strokeWidth={3} strokeLinecap="round" />
      {/* Partes do corpo */}
      {show(1) && <Circle cx={112} cy={50} r={15} stroke={bodyColor} strokeWidth={2.5} fill="none" />}
      {show(2) && <Line x1={112} y1={65} x2={112} y2={112} stroke={bodyColor} strokeWidth={2.5} strokeLinecap="round" />}
      {show(3) && <Line x1={112} y1={80} x2={92}  y2={102} stroke={bodyColor} strokeWidth={2.5} strokeLinecap="round" />}
      {show(4) && <Line x1={112} y1={80} x2={132} y2={102} stroke={bodyColor} strokeWidth={2.5} strokeLinecap="round" />}
      {show(5) && <Line x1={112} y1={112} x2={92}  y2={142} stroke={bodyColor} strokeWidth={2.5} strokeLinecap="round" />}
      {show(6) && <Line x1={112} y1={112} x2={132} y2={142} stroke={bodyColor} strokeWidth={2.5} strokeLinecap="round" />}
    </Svg>
  );
}

// ── Slots das letras ────────────────────────────────────────────────────────
function WordSlots({ displayWord, guessed, revealed }) {
  return (
    <View style={slotS.container}>
      {[...displayWord].map((ch, i) =>
        ch === ' ' ? (
          <View key={i} style={{ width: 10 }} />
        ) : (
          <View key={i} style={[slotS.slot, (revealed || isRevealed(ch, guessed)) && slotS.filled]}>
            <Text style={slotS.letter}>
              {(revealed || isRevealed(ch, guessed)) ? ch.toUpperCase() : ''}
            </Text>
          </View>
        )
      )}
    </View>
  );
}
const slotS = StyleSheet.create({
  container: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7, paddingHorizontal: 6 },
  slot:      { width: 34, height: 42, borderBottomWidth: 2.5, borderBottomColor: colors.border, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 2 },
  filled:    { borderBottomColor: colors.green },
  letter:    { fontSize: 19, fontWeight: '900', color: colors.text },
});

// ══════════════════════════════════════════════════════════════
// TELA PRINCIPAL DA FORCA
// ══════════════════════════════════════════════════════════════
export default function HangmanScreen({ navigation, route }) {
  const {
    mode, difficulty, rounds = 10,
    p1Name = 'Jogador 1', p2Name = 'Jogador 2',
    soundEnabled = true, lang = 'pt', category = 'all',
  } = route.params;

  const cfg    = DIFF_CONFIG[difficulty];
  const insets = useSafeAreaInsets();
  const { toastQueue, consumeToast, reportCorrect, reportGameEnd } = useGameAchievements();

  // ── State ──
  const [phase,         setPhase]         = useState('init');
  const [displayWord,   setDisplayWord]   = useState('');
  const [guessed,       setGuessed]       = useState(new Set());   // letras base corretas
  const [wrongLetters,  setWrongLetters]  = useState([]);          // letras erradas
  const [lastResult,    setLastResult]    = useState(null);        // 'win' | 'lose'
  const [round,         setRound]         = useState(1);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [score,         setScore]         = useState(0);
  const [p1Score,       setP1Score]       = useState(0);
  const [p2Score,       setP2Score]       = useState(0);
  const [lives,         setLives]         = useState(3);
  const [globalTime,    setGlobalTime]    = useState(60);
  const [combo,         setCombo]         = useState(0);
  const [correctCount,  setCorrectCount]  = useState(0);
  const [wrongCount,    setWrongCount]    = useState(0);
  const [maxCombo,      setMaxCombo]      = useState(0);

  // ── Refs ──
  const phaseRef       = useRef('init');
  const currentWordRef = useRef('');
  const displayWordRef = useRef('');
  const usedWordsRef   = useRef([]);
  const guessedRef     = useRef(new Set());
  const wrongRef       = useRef([]);
  const roundRef       = useRef(1);
  const scoreRef       = useRef(0);
  const p1ScoreRef     = useRef(0);
  const p2ScoreRef     = useRef(0);
  const correctRef     = useRef(0);
  const wrongCountRef  = useRef(0);
  const comboRef       = useRef(0);
  const maxComboRef    = useRef(0);
  const globalTimerRef = useRef(null);
  const shakeAnim      = useRef(new Animated.Value(0)).current;
  const resultAnim     = useRef(new Animated.Value(0)).current;
  const aliveRef       = useRef(true);

  const syncPhase = (p) => { phaseRef.current = p; setPhase(p); };

  const triggerShake = () =>
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 7,  duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 55, useNativeDriver: true }),
    ]).start();

  const haptic = (type) => {
    if (!soundEnabled) return;
    if (type === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (type === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const startGlobalTimer = () => {
    globalTimerRef.current = setInterval(() => {
      setGlobalTime(t => {
        if (t <= 1) { clearInterval(globalTimerRef.current); finishGame(); return 0; }
        return t - 1;
      });
    }, 1000);
  };

  // ── Iniciar rodada ──
  const startRound = useCallback(() => {
    if (!aliveRef.current) return;
    const { word, display } = pickWord(difficulty, usedWordsRef.current, lang, category);
    usedWordsRef.current.push(word);
    currentWordRef.current = word;
    displayWordRef.current = display;

    guessedRef.current = new Set();
    wrongRef.current   = [];

    setDisplayWord(display);
    setGuessed(new Set());
    setWrongLetters([]);
    setLastResult(null);

    Animated.timing(resultAnim, { toValue: 0, duration: 0, useNativeDriver: true }).start();
    syncPhase('playing');

    // Fala dica de tamanho
    if (mode !== 'battle') {
      const hint = lang === 'en'
        ? `The word has ${word.length} letters.`
        : `A palavra tem ${word.length} letras.`;
      setTimeout(() => { if (aliveRef.current) speakPhrase(hint, { lang }); }, 300);
    }
  }, [difficulty, lang, category, mode]);

  // ── Vitória na rodada ──
  const onWin = useCallback(() => {
    haptic('success');
    const newCombo = comboRef.current + 1;
    comboRef.current = newCombo;
    setCombo(newCombo);
    if (newCombo > maxComboRef.current) { maxComboRef.current = newCombo; setMaxCombo(newCombo); }
    correctRef.current += 1;
    setCorrectCount(correctRef.current);

    const wrongsUsed = wrongRef.current.length;
    const earned = Math.max(1, MAX_WRONG - wrongsUsed) * cfg.basePoints + (newCombo > 1 ? (newCombo - 1) * 5 : 0);

    if (mode === 'battle') {
      if (currentPlayer === 1) { p1ScoreRef.current += earned; setP1Score(p1ScoreRef.current); }
      else                     { p2ScoreRef.current += earned; setP2Score(p2ScoreRef.current); }
    } else {
      scoreRef.current += earned; setScore(scoreRef.current);
    }

    reportCorrect({ combo: newCombo, timeLeft: MAX_WRONG - wrongsUsed + 2 });
    setLastResult('win');
    syncPhase('reviewing');

    Animated.spring(resultAnim, { toValue: 1, tension: 80, friction: 7, useNativeDriver: true }).start();

    let advanced = false;
    const advance = () => { if (!advanced) { advanced = true; afterRound(); } };
    speakSuccess(newCombo, { lang, onDone: advance, onError: advance });
    setTimeout(advance, 3500);
  }, [cfg.basePoints, mode, currentPlayer, reportCorrect, lang]);

  // ── Derrota na rodada ──
  const onLose = useCallback(() => {
    haptic('error');
    triggerShake();
    comboRef.current = 0;
    setCombo(0);
    wrongCountRef.current += 1;
    setWrongCount(wrongCountRef.current);
    setLastResult('lose');
    syncPhase('reviewing');

    Animated.spring(resultAnim, { toValue: 1, tension: 80, friction: 7, useNativeDriver: true }).start();

    if (mode === 'survival') {
      setLives(l => {
        const nl = l - 1;
        if (nl <= 0) { setTimeout(finishGame, 2000); return 0; }
        return nl;
      });
    }
    setTimeout(afterRound, 2200);
  }, [mode]);

  // ── Pular ──
  const handleSkip = () => {
    if (phaseRef.current !== 'playing') return;
    stopSpeech();
    comboRef.current = 0;
    setCombo(0);
    wrongCountRef.current += 1;
    setWrongCount(wrongCountRef.current);
    setLastResult('lose');
    syncPhase('reviewing');
    Animated.spring(resultAnim, { toValue: 1, tension: 80, friction: 7, useNativeDriver: true }).start();
    setTimeout(afterRound, 2000);
  };

  // ── Próxima rodada ──
  const afterRound = useCallback(() => {
    if (!aliveRef.current) return;
    if (mode === 'battle') {
      if (currentPlayer === 1) {
        setCurrentPlayer(2); syncPhase('cover');
      } else {
        setCurrentPlayer(1);
        const next = roundRef.current + 1;
        roundRef.current = next; setRound(next);
        if (next > rounds) { finishGame(); return; }
        syncPhase('cover');
      }
    } else {
      const next = roundRef.current + 1;
      roundRef.current = next; setRound(next);
      startRound();
    }
  }, [mode, currentPlayer, rounds, startRound]);

  // ── Fim de jogo ──
  const finishGame = useCallback(async () => {
    if (!aliveRef.current) return;
    if (globalTimerRef.current) clearInterval(globalTimerRef.current);
    stopSpeech();
    syncPhase('gameover');
    const newAchievements = await reportGameEnd({
      gameType: 'hangman', mode, difficulty,
      score: scoreRef.current, p1Score: p1ScoreRef.current, p2Score: p2ScoreRef.current,
      correctCount: correctRef.current, wrongCount: wrongCountRef.current,
    });
    navigation.navigate('Results', {
      mode, difficulty, gameType: 'hangman',
      score: scoreRef.current, p1Score: p1ScoreRef.current, p2Score: p2ScoreRef.current,
      p1Name, p2Name,
      correctCount: correctRef.current, wrongCount: wrongCountRef.current,
      skipCount: 0, maxCombo: maxComboRef.current, round: roundRef.current,
      newAchievements,
    });
  }, [mode, difficulty, p1Name, p2Name, reportGameEnd]);

  // ── Pressionar letra ──
  const handleKey = (key) => {
    if (phaseRef.current !== 'playing') return;
    const letter = stripAccents(key);

    // Já usada?
    if (guessedRef.current.has(letter) || wrongRef.current.includes(letter)) return;

    if (currentWordRef.current.includes(letter)) {
      // Acerto
      haptic('light');
      const newGuessed = new Set(guessedRef.current);
      newGuessed.add(letter);
      guessedRef.current = newGuessed;
      setGuessed(new Set(newGuessed));

      // Checar vitória: todas as letras base da palavra foram adivinhadas
      // ('-' e ' ' não são letras jogáveis — são sempre revelados, ver isRevealed)
      const unique = new Set([...currentWordRef.current].filter(c => c !== '-' && c !== ' '));
      if ([...unique].every(l => newGuessed.has(l))) {
        onWin();
      }
    } else {
      // Erro
      haptic('error');
      const newWrong = [...wrongRef.current, letter];
      wrongRef.current = newWrong;
      setWrongLetters([...newWrong]);

      if (newWrong.length >= MAX_WRONG) {
        onLose();
      }
    }
  };

  // ── Init ──
  useEffect(() => {
    aliveRef.current = true;
    if (mode === 'battle') syncPhase('cover');
    else {
      startRound();
      if (mode === 'timeattack') startGlobalTimer();
    }
    return () => {
      aliveRef.current = false;
      if (globalTimerRef.current) clearInterval(globalTimerRef.current);
      stopSpeech();
    };
  }, []);

  // ── Valores derivados ──
  const isPlaying   = phase === 'playing';
  const isReviewing = phase === 'reviewing';
  const isCover     = phase === 'cover';
  const currentPlayerName = currentPlayer === 1 ? p1Name : p2Name;

  const topP1Label = mode === 'battle' ? p1Name : 'PONTOS';
  const topP2Label = mode === 'battle' ? p2Name : mode === 'timeattack' ? '⏱ TEMPO' : mode === 'survival' ? '❤️ VIDAS' : 'RODADA';
  const topP1Value = mode === 'battle' ? p1Score : score;
  const topP2Value = mode === 'battle' ? p2Score : mode === 'timeattack' ? globalTime : mode === 'survival' ? lives : round;

  // ── Tela de cobertura (Battle) ──
  if (isCover) {
    return (
      <View style={[cover.screen, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
        <Text style={cover.icon}>{currentPlayer === 1 ? '👤' : '👥'}</Text>
        <Text style={cover.title}>Vez de {currentPlayerName}</Text>
        <Text style={cover.sub}>{`Rodada ${round} de ${rounds}\n\nPasse o aparelho para ${currentPlayerName}!`}</Text>
        <View style={cover.scoreRow}>
          <View style={[cover.scoreBox, { borderColor: colors.blue }]}>
            <Text style={[cover.scoreName, { color: colors.blue }]}>{p1Name}</Text>
            <Text style={cover.scoreVal}>{p1Score} pts</Text>
          </View>
          <Text style={{ color: colors.muted, fontWeight: '900', fontSize: 18 }}>VS</Text>
          <View style={[cover.scoreBox, { borderColor: colors.purple }]}>
            <Text style={[cover.scoreName, { color: colors.purple }]}>{p2Name}</Text>
            <Text style={cover.scoreVal}>{p2Score} pts</Text>
          </View>
        </View>
        <TouchableOpacity style={cover.readyBtn} onPress={startRound} activeOpacity={0.85}>
          <Text style={cover.readyBtnText}>Estou pronto! ▶</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Tela principal ──
  return (
    <View style={[s.screen, { paddingTop: insets.top + 8 }]}>

      <AchievementToast queue={toastQueue} onConsumed={consumeToast} topInset={insets.top + 8} />

      {/* Top bar */}
      <View style={s.topBar}>
        <View style={s.infoBox}>
          <Text style={s.infoLabel}>{topP1Label}</Text>
          <Text style={[s.infoValue, mode === 'battle' && { color: colors.blue }]}>{topP1Value}</Text>
        </View>
        <Text style={s.gameTitle}>🪢 FORCA</Text>
        <View style={s.infoBox}>
          <Text style={s.infoLabel}>{topP2Label}</Text>
          <Text style={[s.infoValue, mode === 'battle' && { color: colors.purple }]}>{topP2Value}</Text>
        </View>
      </View>

      {/* Banner jogador (battle) */}
      {mode === 'battle' && (
        <View style={[s.playerBanner, currentPlayer === 1 ? s.bannerP1 : s.bannerP2]}>
          <Text style={[s.playerBannerText, { color: currentPlayer === 1 ? colors.blue : colors.purple }]}>
            {currentPlayer === 1 ? '👤' : '👥'} {currentPlayerName}
          </Text>
        </View>
      )}

      {/* Área central: forca + slots */}
      <View style={s.central}>

        {/* Forca SVG */}
        <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
          <HangmanFigure wrongCount={wrongLetters.length} />
        </Animated.View>

        {/* Letras erradas */}
        <View style={s.wrongRow}>
          <Text style={s.wrongLabel}>Erradas: </Text>
          {wrongLetters.length === 0
            ? <Text style={s.wrongEmpty}>—</Text>
            : wrongLetters.map(l => (
              <Text key={l} style={s.wrongLetter}>{l.toUpperCase()}</Text>
            ))
          }
        </View>

        {/* Slots das letras */}
        <WordSlots
          displayWord={displayWord}
          guessed={guessed}
          revealed={isReviewing}
        />

        {/* Dica de tamanho */}
        <Text style={s.hint}>
          {currentWordRef.current
            ? `${currentWordRef.current.length} letra${currentWordRef.current.length !== 1 ? 's' : ''} · ${MAX_WRONG - wrongLetters.length} chance${MAX_WRONG - wrongLetters.length !== 1 ? 's' : ''}`
            : ''}
        </Text>

        {/* Resultado da rodada */}
        {isReviewing && (
          <Animated.View
            style={[
              s.resultBadge,
              lastResult === 'win' ? s.resultWin : s.resultLose,
              {
                opacity: resultAnim,
                transform: [{ scale: resultAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
              },
            ]}
          >
            <Text style={s.resultIcon}>{lastResult === 'win' ? '🎉' : '💀'}</Text>
            <View>
              <Text style={s.resultText}>
                {lastResult === 'win' ? 'Acertou!' : `Era: ${displayWordRef.current.toUpperCase()}`}
              </Text>
              {lastResult === 'win' && combo > 1 && (
                <Text style={s.comboText}>🔥 {combo}x COMBO!</Text>
              )}
            </View>
          </Animated.View>
        )}

        {/* Pular / Sair */}
        {isPlaying && (
          <View style={s.actionsRow}>
            <TouchableOpacity style={s.smallBtn} onPress={handleSkip} activeOpacity={0.8}>
              <Text style={s.smallBtnText}>⏭ {lang === 'en' ? 'Skip' : 'Pular'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.smallBtn} onPress={() => {
              aliveRef.current = false;
              if (globalTimerRef.current) clearInterval(globalTimerRef.current);
              stopSpeech();
              navigation.navigate('Menu');
            }}>
              <Text style={[s.smallBtnText, { color: colors.muted }]}>✕ {lang === 'en' ? 'Exit' : 'Sair'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Teclado */}
      <View style={s.keyboardWrap}>
        <CustomKeyboard
          onKey={handleKey}
          onBackspace={() => {}}
          onSubmit={() => {}}
          disabled={!isPlaying}
          soundEnabled={false}
          lang={lang}
          usedCorrect={[...guessed]}
          usedWrong={wrongLetters}
          hideConfirm={true}
          bottomInset={insets.bottom}
        />
      </View>

    </View>
  );
}

// ── Estilos ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', maxWidth: 480, marginBottom: 6,
  },
  infoBox: {
    backgroundColor: colors.bg2, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
    paddingVertical: 7, paddingHorizontal: 12, alignItems: 'center', minWidth: 78,
  },
  infoLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  infoValue: { color: colors.text, fontWeight: '900', fontSize: 20 },
  gameTitle: { color: colors.orange, fontSize: 17, fontWeight: '900', letterSpacing: 1 },

  playerBanner: { width: '100%', maxWidth: 480, padding: 9, borderRadius: 10, marginBottom: 6, borderLeftWidth: 3 },
  bannerP1: { backgroundColor: 'rgba(17,138,178,0.12)', borderLeftColor: colors.blue },
  bannerP2: { backgroundColor: 'rgba(200,96,224,0.12)', borderLeftColor: colors.purple },
  playerBannerText: { fontWeight: '700', fontSize: 14 },

  central: { flex: 1, alignItems: 'center', justifyContent: 'flex-start', width: '100%' },

  wrongRow:    { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10, gap: 4 },
  wrongLabel:  { color: colors.muted, fontSize: 13, fontWeight: '600' },
  wrongLetter: { color: colors.red, fontSize: 14, fontWeight: '900', backgroundColor: colors.bg3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  wrongEmpty:  { color: colors.muted, fontSize: 14 },

  hint: { color: colors.muted, fontSize: 12, fontWeight: '600', marginTop: 12, marginBottom: 4 },

  resultBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14,
    marginTop: 10, maxWidth: 380,
  },
  resultWin:  { backgroundColor: 'rgba(6,214,160,0.12)',  borderWidth: 1.5, borderColor: colors.green },
  resultLose: { backgroundColor: 'rgba(230,57,70,0.12)', borderWidth: 1.5, borderColor: colors.red },
  resultIcon: { fontSize: 22 },
  resultText: { color: colors.text, fontWeight: '800', fontSize: 15 },
  comboText:  { color: colors.orange, fontWeight: '900', fontSize: 13, marginTop: 2 },

  actionsRow: {
    flexDirection: 'row', gap: 8, width: '100%', maxWidth: 480,
    justifyContent: 'center', marginTop: 14,
  },
  smallBtn: {
    backgroundColor: colors.bg2, borderRadius: 10, borderWidth: 1, borderColor: colors.border,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  smallBtnText: { color: colors.text, fontWeight: '700', fontSize: 13 },

  keyboardWrap: { width: '100%', marginTop: 'auto' },
});

const cover = StyleSheet.create({
  screen:      { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  icon:        { fontSize: 68, marginBottom: 14 },
  title:       { color: colors.yellow, fontSize: 24, fontWeight: '900', textAlign: 'center', marginBottom: 10 },
  sub:         { color: colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  scoreRow:    { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 36 },
  scoreBox:    { alignItems: 'center', backgroundColor: colors.bg2, borderRadius: 14, borderWidth: 2, padding: 16, minWidth: 110 },
  scoreName:   { fontWeight: '800', fontSize: 13, marginBottom: 4 },
  scoreVal:    { color: colors.text, fontWeight: '900', fontSize: 22 },
  readyBtn:    { backgroundColor: colors.red, paddingVertical: 15, paddingHorizontal: 36, borderRadius: 16, shadowColor: colors.red, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  readyBtnText: { color: '#fff', fontWeight: '900', fontSize: 17 },
});
