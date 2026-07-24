import React, {
  useState, useEffect, useRef, useCallback,
} from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { colors, DIFF_CONFIG } from '../constants/theme';
import { pickWord } from '../data/words';
import { speakWord, stopSpeech, speakPhrase, speakSuccess } from '../utils/speech';
import CustomKeyboard from '../components/CustomKeyboard';
import AchievementToast from '../components/AchievementToast';
import useGameAchievements from '../hooks/useGameAchievements';

// --------------- Timer Circle ---------------
const RADIUS = 30;
const CIRC   = 2 * Math.PI * RADIUS;

function TimerCircle({ timeLeft, totalTime }) {
  const pct    = totalTime > 0 ? timeLeft / totalTime : 0;
  const offset = CIRC * (1 - pct);
  const stroke = pct > 0.5 ? colors.green : pct > 0.25 ? colors.yellow : colors.red;
  return (
    <View style={timerStyles.wrap}>
      <Svg width={72} height={72} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={36} cy={36} r={RADIUS} fill="none" stroke={colors.bg3} strokeWidth={6} />
        <Circle cx={36} cy={36} r={RADIUS} fill="none" stroke={stroke} strokeWidth={6}
          strokeDasharray={`${CIRC} ${CIRC}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <Text style={[timerStyles.num, { color: pct <= 0.25 ? colors.red : colors.text }]}>
        {timeLeft}
      </Text>
    </View>
  );
}
const timerStyles = StyleSheet.create({
  wrap: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  num:  { position: 'absolute', fontSize: 20, fontWeight: '900' },
});

// --------------- Letter Slots ---------------
function LetterSlots({ word, typed, phase }) {
  const isReviewing = phase === 'reviewing';
  return (
    <View style={slotStyles.container}>
      {Array.from({ length: word.length }, (_, i) => {
        const ch        = isReviewing ? word[i].toUpperCase() : (typed[i] || '');
        const isActive  = !isReviewing && i === typed.length;
        const isFilled  = !isReviewing && !!typed[i];
        const isCorrect = isReviewing && (typed[i]?.toLowerCase() === word[i]?.toLowerCase());
        const isWrong   = isReviewing && !!word[i] && !isCorrect;

        return (
          <View key={i} style={[
            slotStyles.slot,
            isFilled  && slotStyles.slotFilled,
            isActive  && slotStyles.slotActive,
            isCorrect && slotStyles.slotCorrect,
            isWrong   && slotStyles.slotWrong,
          ]}>
            <Text style={[
              slotStyles.letter,
              isCorrect && { color: colors.green },
              isWrong   && { color: colors.red },
            ]}>
              {ch.toUpperCase()}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
const slotStyles = StyleSheet.create({
  container:   { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7, paddingHorizontal: 8, marginVertical: 10 },
  slot:        { width: 44, height: 54, borderRadius: 10, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.bg2, alignItems: 'center', justifyContent: 'center' },
  slotFilled:  { borderColor: colors.blue },
  slotActive:  { borderColor: colors.yellow, shadowColor: colors.yellow, shadowOpacity: 0.5, shadowRadius: 6, elevation: 4 },
  slotCorrect: { borderColor: colors.green, backgroundColor: 'rgba(6,214,160,0.1)' },
  slotWrong:   { borderColor: colors.red,   backgroundColor: 'rgba(230,57,70,0.1)' },
  letter:      { fontSize: 22, fontWeight: '900', color: colors.text },
});

// ============================================================
// MAIN COMPONENT
// ============================================================
const PROG_LEVELS = ['facil', 'medio', 'dificil', 'expert'];

export default function GameScreen({ navigation, route }) {
  const { mode, difficulty, rounds, p1Name, p2Name, soundEnabled, lang = 'pt', category = 'all' } = route.params;
  const insets = useSafeAreaInsets();

  // Modo progressivo: nível aumenta a cada 5 acertos
  const [progLevelIdx, setProgLevelIdx] = useState(0);
  const [progCombo, setProgCombo]       = useState(0);  // acertos desde o último level-up
  const [levelUpMsg, setLevelUpMsg]     = useState('');
  const progLevelIdxRef = useRef(0);
  const progComboRef    = useRef(0);

  const effectiveDifficulty = mode === 'progressivo' ? PROG_LEVELS[progLevelIdx] : difficulty;
  const cfg = DIFF_CONFIG[effectiveDifficulty];
  const { toastQueue, consumeToast, reportCorrect, reportGameEnd } = useGameAchievements();

  // ---- State ----
  const [phase, setPhase]             = useState('init');
  const [currentWord, setCurrentWord] = useState('');
  const [displayWord, setDisplayWord] = useState('');
  const [typed, setTyped]             = useState('');
  const [timeLeft, setTimeLeft]       = useState(cfg.answerTime);
  const [listenCount, setListenCount] = useState(0);
  const [isSpeaking, setIsSpeaking]   = useState(false);
  const [lastResult, setLastResult]   = useState(null);

  // Scores
  const [score, setScore]               = useState(0);
  const [p1Score, setP1Score]           = useState(0);
  const [p2Score, setP2Score]           = useState(0);
  const [round, setRound]               = useState(1);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [combo, setCombo]               = useState(0);
  const [lives, setLives]               = useState(3);
  const [hintsLeft, setHintsLeft]       = useState(3);
  const [globalTime, setGlobalTime]     = useState(60);

  // Stats
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount]     = useState(0);
  const [skipCount, setSkipCount]       = useState(0);
  const [maxCombo, setMaxCombo]         = useState(0);

  // Refs
  const timerRef       = useRef(null);
  const globalTimerRef = useRef(null);
  const usedWordsRef   = useRef([]);
  const currentWordRef  = useRef('');
  const displayWordRef  = useRef('');   // versão com acento (target real)
  const phaseRef       = useRef('init');
  const timeLeftRef    = useRef(cfg.answerTime);
  const comboRef       = useRef(0);
  const scoreRef       = useRef(0);
  const p1ScoreRef     = useRef(0);
  const p2ScoreRef     = useRef(0);
  const correctRef     = useRef(0);
  const wrongRef       = useRef(0);
  const skipRef        = useRef(0);
  const maxComboRef    = useRef(0);
  const roundRef       = useRef(1);

  // Animations
  const shakeAnim    = useRef(new Animated.Value(0)).current;
  const speakerPulse = useRef(new Animated.Value(1)).current;
  const pulseLoop    = useRef(null);
  const aliveRef     = useRef(true);

  // ---- Helpers ----
  const syncPhase = (p) => { phaseRef.current = p; setPhase(p); };

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,  duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const startSpeakerPulse = () => {
    pulseLoop.current?.stop();
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(speakerPulse, { toValue: 1.13, duration: 700, useNativeDriver: true }),
        Animated.timing(speakerPulse, { toValue: 1,    duration: 700, useNativeDriver: true }),
      ])
    );
    pulseLoop.current.start();
  };

  const stopSpeakerPulse = () => {
    pulseLoop.current?.stop();
    Animated.timing(speakerPulse, { toValue: 1, duration: 150, useNativeDriver: true }).start();
  };

  const haptic = (type) => {
    if (!soundEnabled) return;
    if (type === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (type === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // ---- Timers ----
  const clearWordTimer = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  const startWordTimer = () => {
    clearWordTimer();
    timeLeftRef.current = cfg.answerTime;
    setTimeLeft(cfg.answerTime);
    timerRef.current = setInterval(() => {
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 3 && timeLeftRef.current > 0) haptic('light');
      if (timeLeftRef.current <= 0) {
        clearWordTimer();
        if (phaseRef.current === 'typing' || phaseRef.current === 'listening') {
          onTimeout();
        }
      }
    }, 1000);
  };

  const startGlobalTimer = () => {
    globalTimerRef.current = setInterval(() => {
      setGlobalTime(t => {
        if (t <= 1) { clearInterval(globalTimerRef.current); finishGame(); return 0; }
        return t - 1;
      });
    }, 1000);
  };

  // ---- Word picking ----
  const getNextWord = useCallback(() => {
    const lvl = mode === 'progressivo' ? PROG_LEVELS[progLevelIdxRef.current] : difficulty;
    const { word, display } = pickWord(lvl, usedWordsRef.current, lang, category);
    usedWordsRef.current.push(word);
    currentWordRef.current = word;
    displayWordRef.current = display;
    return { word, display };
  }, [difficulty]);

  // ---- Start round ----
  const startRound = useCallback(() => {
    if (!aliveRef.current) return;
    const { word, display } = getNextWord();
    setCurrentWord(word);
    setDisplayWord(display);
    setTyped('');
    setListenCount(0);
    setLastResult(null);
    setTimeLeft(cfg.answerTime);
    timeLeftRef.current = cfg.answerTime;
    syncPhase('listening');
    startSpeakerPulse();
    if (mode !== 'battle') {
      setTimeout(() => doSpeak(word), 300);
    }
  }, [getNextWord, mode, cfg.answerTime]);

  // ---- TTS ----
  const doSpeak = (word) => {
    if (!aliveRef.current || !word) return;
    setIsSpeaking(true);
    stopSpeakerPulse();
    setListenCount(c => c + 1);

    // Fala a palavra após o bordão inicial
    const speakTheWord = () => {
      if (!aliveRef.current) return;
      speakWord(word, {
        lang,
        onStart: () => setIsSpeaking(true),
        onDone: () => {
          if (!aliveRef.current) return;
          setIsSpeaking(false);
          startSpeakerPulse();
          if (phaseRef.current === 'listening') {
            syncPhase('typing');
            startWordTimer();
          }
        },
      });
    };

    const prefix = lang === 'en' ? 'The word is:' : 'A palavra é:';
    speakPhrase(prefix, { lang, onDone: speakTheWord, onError: speakTheWord });
  };

  const handleListenAgain = () => {
    if (isSpeaking) return;
    if (cfg.maxListens !== 99 && listenCount >= cfg.maxListens) return;
    doSpeak(currentWordRef.current);
  };

  // ---- Keyboard handlers ----
  const handleKey = (key) => {
    if (phaseRef.current !== 'typing') return;
    setTyped(prev => {
      if (prev.length >= currentWordRef.current.length) return prev;
      return prev + key;
    });
  };

  const handleBackspace = () => {
    if (phaseRef.current !== 'typing') return;
    setTyped(prev => prev.slice(0, -1));
  };

  // ---- Submit ----
  const handleSubmit = () => {
    if (phaseRef.current !== 'typing') return;
    setTyped(prev => {
      if (!prev.trim()) return prev;
      clearWordTimer();
      // Comparação estrita: acento é obrigatório quando a palavra o exige
      const correct = prev.trim().toLowerCase() === displayWordRef.current.toLowerCase();
      if (correct) onCorrect(prev);
      else         onWrong(prev);
      return prev;
    });
  };

  const handleSkip = () => {
    if (phaseRef.current !== 'typing' && phaseRef.current !== 'listening') return;
    clearWordTimer();
    stopSpeech();
    skipRef.current += 1;
    setSkipCount(skipRef.current);
    comboRef.current = 0;
    setCombo(0);
    setLastResult('skip');
    syncPhase('reviewing');
    haptic('error');
    setTimeout(afterRound, 1400);
  };

  const handleHint = () => {
    if (phaseRef.current !== 'typing') return;
    if (hintsLeft <= 0) return;
    setHintsLeft(h => h - 1);
    haptic('light');
    const word = displayWordRef.current;  // hint revela letras acentuadas
    setTyped(prev => {
      for (let i = 0; i < word.length; i++) {
        if (!prev[i]) return word.slice(0, i + 1);
      }
      return prev;
    });
  };

  // ---- Result handlers ----
  const onCorrect = (typedVal) => {
    haptic('success');
    const newCombo = comboRef.current + 1;
    comboRef.current = newCombo;
    setCombo(newCombo);
    if (newCombo > maxComboRef.current) { maxComboRef.current = newCombo; setMaxCombo(newCombo); }
    correctRef.current += 1;
    setCorrectCount(correctRef.current);
    setLastResult('correct');
    syncPhase('reviewing');

    const bonus      = Math.floor(timeLeftRef.current * 0.5);
    const comboBonus = newCombo > 1 ? (newCombo - 1) * 5 : 0;
    const earned     = cfg.basePoints + bonus + comboBonus;

    if (mode === 'battle') {
      if (currentPlayer === 1) { p1ScoreRef.current += earned; setP1Score(p1ScoreRef.current); }
      else                     { p2ScoreRef.current += earned; setP2Score(p2ScoreRef.current); }
    } else {
      scoreRef.current += earned; setScore(scoreRef.current);
    }

    reportCorrect({ combo: newCombo, timeLeft: timeLeftRef.current });

    // ── Modo Progressivo: level-up a cada 5 acertos ──
    if (mode === 'progressivo') {
      const newProgCombo = progComboRef.current + 1;
      progComboRef.current = newProgCombo;
      setProgCombo(newProgCombo);
      if (newProgCombo >= 5 && progLevelIdxRef.current < PROG_LEVELS.length - 1) {
        const newLvl = progLevelIdxRef.current + 1;
        progLevelIdxRef.current = newLvl;
        setProgLevelIdx(newLvl);
        progComboRef.current = 0;
        setProgCombo(0);
        const levelNames = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', expert: 'Expert' };
        setLevelUpMsg(`🎉 Subiu para ${levelNames[PROG_LEVELS[newLvl]]}!`);
        setTimeout(() => setLevelUpMsg(''), 2500);
      }
    }

    // Comemoração de acerto (com ênfase crescente por combo) — avança ao TTS terminar
    let advanced = false;
    const advance = () => { if (!advanced) { advanced = true; afterRound(); } };
    speakSuccess(newCombo, { lang, onDone: advance, onError: advance });
    setTimeout(advance, 5000); // fallback: garante avanço mesmo se TTS falhar
  };

  const onWrong = (typedVal) => {
    haptic('error');
    triggerShake();
    comboRef.current = 0; setCombo(0);
    wrongRef.current += 1; setWrongCount(wrongRef.current);
    setLastResult('wrong');
    syncPhase('reviewing');

    if (mode === 'survival') {
      setLives(l => {
        const nl = l - 1;
        if (nl <= 0) { setTimeout(finishGame, 1400); return 0; }
        return nl;
      });
    }
    setTimeout(afterRound, 1500);
  };

  const onTimeout = () => {
    haptic('error');
    triggerShake();
    comboRef.current = 0; setCombo(0);
    wrongRef.current += 1; setWrongCount(wrongRef.current);
    setLastResult('timeout');
    syncPhase('reviewing');
    stopSpeech();

    if (mode === 'survival') {
      setLives(l => {
        const nl = l - 1;
        if (nl <= 0) { setTimeout(finishGame, 1400); return 0; }
        return nl;
      });
    }
    setTimeout(afterRound, 1500);
  };

  // ---- After round ----
  const afterRound = useCallback(() => {
    if (!aliveRef.current) return;
    if (mode === 'battle') {
      if (currentPlayer === 1) {
        setCurrentPlayer(2);
        syncPhase('cover');
      } else {
        setCurrentPlayer(1);
        const nextRound = roundRef.current + 1;
        roundRef.current = nextRound;
        setRound(nextRound);
        if (nextRound > rounds) { finishGame(); return; }
        syncPhase('cover');
      }
    } else if (mode === 'survival') {
      const nextRound = roundRef.current + 1;
      roundRef.current = nextRound;
      setRound(nextRound);
      startRound();
    } else {
      const nextRound = roundRef.current + 1;
      roundRef.current = nextRound;
      setRound(nextRound);
      startRound();
    }
  }, [mode, currentPlayer, rounds, startRound]);

  // ---- Finish game ----
  const finishGame = useCallback(async () => {
    if (!aliveRef.current) return;
    clearWordTimer();
    if (globalTimerRef.current) clearInterval(globalTimerRef.current);
    stopSpeech();
    syncPhase('gameover');
    const newAchievements = await reportGameEnd({
      gameType: 'spelling', mode, difficulty,
      score: scoreRef.current, p1Score: p1ScoreRef.current, p2Score: p2ScoreRef.current,
      correctCount: correctRef.current, wrongCount: wrongRef.current,
    });
    navigation.navigate('Results', {
      mode, difficulty, gameType: 'spelling',
      score:        scoreRef.current,
      p1Score:      p1ScoreRef.current,
      p2Score:      p2ScoreRef.current,
      p1Name, p2Name,
      correctCount: correctRef.current,
      wrongCount:   wrongRef.current,
      skipCount:    skipRef.current,
      maxCombo:     maxComboRef.current,
      round:        roundRef.current,
      newAchievements,
    });
  }, [mode, difficulty, p1Name, p2Name, reportGameEnd]);

  // ---- Battle: player ready ----
  const handlePlayerReady = () => {
    startRound();
  };

  // ---- Init ----
  useEffect(() => {
    aliveRef.current = true;
    if (mode === 'battle') {
      syncPhase('cover');
    } else {
      startRound();
      if (mode === 'timeattack') startGlobalTimer();
    }
    return () => {
      aliveRef.current = false;
      clearWordTimer();
      if (globalTimerRef.current) clearInterval(globalTimerRef.current);
      stopSpeech();
      pulseLoop.current?.stop();
    };
  }, []);

  // ---- Computed ----
  const canListen      = cfg.maxListens === 99 || listenCount < cfg.maxListens;
  const isListening    = phase === 'listening';
  const isTyping       = phase === 'typing';
  const isReviewing    = phase === 'reviewing';
  const isCover        = phase === 'cover';
  const kbDisabled     = !isTyping;
  const currentPlayerName = currentPlayer === 1 ? p1Name : p2Name;

  const topBarP1Label  = mode === 'battle' ? p1Name  : 'PONTOS';
  const topBarP2Label  = mode === 'battle' ? p2Name  : (mode === 'timeattack' ? '⏱ TEMPO' : mode === 'survival' ? '❤️ VIDAS' : 'RODADA');
  const topBarP1Value  = mode === 'battle' ? p1Score : score;
  const topBarP2Value  = mode === 'battle' ? p2Score : (mode === 'timeattack' ? globalTime : mode === 'survival' ? lives : round);

  // ---- BATTLE COVER SCREEN ----
  if (isCover) {
    return (
      <View style={[coverStyles.screen, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
        <Text style={coverStyles.icon}>{currentPlayer === 1 ? '👤' : '👥'}</Text>
        <Text style={coverStyles.title}>Vez de {currentPlayerName}</Text>
        <Text style={coverStyles.sub}>
          {`Rodada ${round} de ${rounds}\n\nPasse o aparelho para ${currentPlayerName} e cubra a tela!`}
        </Text>
        <View style={coverStyles.scoreRow}>
          <View style={[coverStyles.scoreBox, { borderColor: colors.blue }]}>
            <Text style={[coverStyles.scoreName, { color: colors.blue }]}>{p1Name}</Text>
            <Text style={coverStyles.scoreVal}>{p1Score} pts</Text>
          </View>
          <Text style={{ color: colors.muted, fontWeight: '900', fontSize: 18 }}>VS</Text>
          <View style={[coverStyles.scoreBox, { borderColor: colors.purple }]}>
            <Text style={[coverStyles.scoreName, { color: colors.purple }]}>{p2Name}</Text>
            <Text style={coverStyles.scoreVal}>{p2Score} pts</Text>
          </View>
        </View>
        <TouchableOpacity style={coverStyles.readyBtn} onPress={handlePlayerReady} activeOpacity={0.85}>
          <Text style={coverStyles.readyBtnText}>Estou pronto! ▶</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ---- MAIN GAME ----
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>

      {/* Conquistas toast */}
      <AchievementToast
        queue={toastQueue}
        onConsumed={consumeToast}
        topInset={insets.top + 8}
      />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>{topBarP1Label}</Text>
          <Text style={[styles.infoValue, mode === 'battle' && { color: colors.blue }]}>
            {topBarP1Value}
          </Text>
        </View>
        <TimerCircle timeLeft={timeLeft} totalTime={cfg.answerTime} />
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>{topBarP2Label}</Text>
          <Text style={[styles.infoValue, mode === 'battle' && { color: colors.purple }]}>
            {topBarP2Value}
          </Text>
        </View>
      </View>

      {/* Player banner (battle) */}
      {mode === 'battle' && (
        <View style={[styles.playerBanner, currentPlayer === 1 ? styles.bannerP1 : styles.bannerP2]}>
          <Text style={[styles.playerBannerText, { color: currentPlayer === 1 ? colors.blue : colors.purple }]}>
            {currentPlayer === 1 ? '👤' : '👥'} {currentPlayerName}
          </Text>
        </View>
      )}

      {/* Progressivo level indicator */}
      {mode === 'progressivo' && (
        <View style={styles.progBar}>
          <Text style={styles.progBarLevel}>
            📈 {['Fácil','Médio','Difícil','Expert'][progLevelIdx]}
          </Text>
          <View style={styles.progBarDots}>
            {[0,1,2,3,4].map(i => (
              <View key={i} style={[styles.progBarDot, i < progCombo && styles.progBarDotFilled]} />
            ))}
          </View>
        </View>
      )}

      {/* Level-up banner */}
      {!!levelUpMsg && (
        <View style={styles.levelUpBanner}>
          <Text style={styles.levelUpText}>{levelUpMsg}</Text>
        </View>
      )}

      {/* WORD COUNT HINT */}
      <Text style={styles.wordCountHint}>
        {currentWord
          ? lang === 'en'
            ? `${currentWord.length} ${currentWord.length === 1 ? 'letter' : 'letters'}`
            : `${currentWord.length} ${currentWord.length === 1 ? 'letra' : 'letras'}`
          : ''}
      </Text>

      {/* LETTER SLOTS */}
      <Animated.View style={{ transform: [{ translateX: shakeAnim }], width: '100%' }}>
        {currentWord ? (
          <LetterSlots word={displayWord} typed={typed} phase={phase} />
        ) : (
          <View style={{ height: 80 }} />
        )}
      </Animated.View>

      {/* RESULT FEEDBACK */}
      {isReviewing && (
        <View style={[styles.resultBadge, lastResult === 'correct' ? styles.resultCorrect : styles.resultWrong]}>
          <Text style={styles.resultIcon}>
            {lastResult === 'correct' ? '✅' : lastResult === 'timeout' ? '⏱' : lastResult === 'skip' ? '⏭' : '❌'}
          </Text>
          <View>
            <Text style={styles.resultText}>
              {lastResult === 'correct'
                ? `Correto! +${cfg.basePoints + Math.floor(timeLeftRef.current * 0.5)}pts`
                : `Era: ${displayWord.toUpperCase()}`
              }
            </Text>
            {combo > 1 && lastResult === 'correct' && (
              <Text style={styles.comboText}>🔥 {combo}x COMBO!</Text>
            )}
          </View>
        </View>
      )}

      {/* SPEAKER BUTTON */}
      {(isListening || isTyping) && (
        <View style={styles.speakerSection}>
          <Animated.View style={{ transform: [{ scale: speakerPulse }] }}>
            <TouchableOpacity
              style={[
                styles.speakerBtn,
                isSpeaking && { backgroundColor: colors.orange },
                (!canListen && isTyping) && styles.speakerBtnDisabled,
              ]}
              onPress={() => {
                if (isListening) doSpeak(currentWordRef.current);
                else handleListenAgain();
              }}
              disabled={isSpeaking || (!canListen && isTyping)}
              activeOpacity={0.8}
            >
              <Text style={styles.speakerIcon}>{isSpeaking ? '🔊' : '🔉'}</Text>
            </TouchableOpacity>
          </Animated.View>
          <Text style={styles.speakerLabel}>
            {isSpeaking
              ? (lang === 'en' ? 'Listening...'          : 'Ouvindo...')
              : isListening
                ? (lang === 'en' ? 'Tap to hear the word' : 'Toque para ouvir a palavra')
                : canListen
                  ? (lang === 'en'
                      ? `Listen again (${cfg.maxListens === 99 ? '∞' : cfg.maxListens - listenCount} left)`
                      : `Ouvir novamente (${cfg.maxListens === 99 ? '∞' : cfg.maxListens - listenCount}x restantes)`)
                  : (lang === 'en' ? 'No listens left' : 'Sem ouvidores restantes')
            }
          </Text>
        </View>
      )}

      {/* HINT + SKIP row */}
      {(isTyping || isListening) && (
        <View style={styles.hintSkipRow}>
          <TouchableOpacity style={styles.smallBtn} onPress={handleSkip} activeOpacity={0.8}>
            <Text style={styles.smallBtnText}>{lang === 'en' ? '⏭ Skip' : '⏭ Pular'}</Text>
          </TouchableOpacity>
          {isTyping && (
            <TouchableOpacity
              style={[styles.smallBtn, styles.hintBtn, hintsLeft === 0 && { opacity: 0.4 }]}
              onPress={handleHint}
              disabled={hintsLeft === 0}
              activeOpacity={0.8}
            >
              <Text style={[styles.smallBtnText, { color: colors.yellow }]}>
                {lang === 'en' ? `💡 Hint (${hintsLeft})` : `💡 Dica (${hintsLeft})`}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.smallBtn} onPress={() => {
            aliveRef.current = false;
            clearWordTimer();
            if (globalTimerRef.current) clearInterval(globalTimerRef.current);
            stopSpeech();
            navigation.navigate('Menu');
          }}>
            <Text style={[styles.smallBtnText, { color: colors.muted }]}>{lang === 'en' ? '✕ Exit' : '✕ Sair'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ───── TECLADO CUSTOMIZADO ─────
          Fica fixo na parte de baixo — sem teclado do sistema,
          sem corretor ortográfico, sem sugestões. */}
      <View style={styles.keyboardWrap}>
        <CustomKeyboard
          onKey={handleKey}
          onBackspace={handleBackspace}
          onSubmit={handleSubmit}
          disabled={kbDisabled}
          soundEnabled={soundEnabled}
          lang={lang}
          showSpaceBar={true}
          showSymbols={true}
          bottomInset={insets.bottom}
        />
      </View>

    </View>
  );
}

// ---- Styles ----
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    paddingHorizontal: 12,
    // Espaço para o teclado fixo na base
    paddingBottom: 0,
  },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', maxWidth: 480, marginBottom: 8,
  },
  infoBox: {
    backgroundColor: colors.bg2, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
    paddingVertical: 7, paddingHorizontal: 12, alignItems: 'center', minWidth: 78,
  },
  infoLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  infoValue: { color: colors.text, fontWeight: '900', fontSize: 20 },

  playerBanner: { width: '100%', maxWidth: 480, padding: 9, borderRadius: 10, marginBottom: 6, borderLeftWidth: 3 },
  bannerP1: { backgroundColor: 'rgba(17,138,178,0.12)', borderLeftColor: colors.blue },
  bannerP2: { backgroundColor: 'rgba(200,96,224,0.12)', borderLeftColor: colors.purple },
  playerBannerText: { fontWeight: '700', fontSize: 14 },

  wordCountHint: { color: colors.muted, fontWeight: '700', fontSize: 13, letterSpacing: 1, marginBottom: 2 },

  resultBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14,
    marginVertical: 6, maxWidth: 380,
  },
  resultCorrect: { backgroundColor: 'rgba(6,214,160,0.12)', borderWidth: 1.5, borderColor: colors.green },
  resultWrong:   { backgroundColor: 'rgba(230,57,70,0.12)',  borderWidth: 1.5, borderColor: colors.red },
  resultIcon:    { fontSize: 22 },
  resultText:    { color: colors.text, fontWeight: '800', fontSize: 15 },
  comboText:     { color: colors.orange, fontWeight: '900', fontSize: 13 },

  speakerSection: { alignItems: 'center', marginVertical: 8 },
  speakerBtn: {
    width: 82, height: 82, borderRadius: 41,
    backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.blue, shadowOpacity: 0.5, shadowRadius: 16, elevation: 10,
  },
  speakerBtnDisabled: { backgroundColor: colors.bg3, shadowOpacity: 0 },
  speakerIcon:  { fontSize: 36 },
  speakerLabel: { color: colors.muted, fontSize: 12, marginTop: 8, fontWeight: '600', textAlign: 'center' },

  hintSkipRow: {
    flexDirection: 'row', gap: 8, width: '100%', maxWidth: 480,
    justifyContent: 'center', marginBottom: 6,
  },
  smallBtn: {
    backgroundColor: colors.bg2, borderRadius: 10, borderWidth: 1, borderColor: colors.border,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  hintBtn:     { borderColor: colors.yellow + '66' },
  smallBtnText: { color: colors.text, fontWeight: '700', fontSize: 13 },

  keyboardWrap: { width: '100%', marginTop: 'auto' },

  // Progressivo
  progBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.bg2, borderRadius: 10, borderWidth: 1,
    borderColor: 'rgba(255,209,102,0.3)',
    paddingVertical: 6, paddingHorizontal: 14, marginBottom: 6,
    width: '100%', maxWidth: 480,
  },
  progBarLevel:     { color: colors.yellow, fontWeight: '800', fontSize: 13, flex: 1 },
  progBarDots:      { flexDirection: 'row', gap: 5 },
  progBarDot:       { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.bg3, borderWidth: 1, borderColor: colors.border },
  progBarDotFilled: { backgroundColor: colors.yellow, borderColor: colors.yellow },
  levelUpBanner:    { backgroundColor: 'rgba(255,209,102,0.15)', borderWidth: 1.5, borderColor: colors.yellow, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 8, marginBottom: 6 },
  levelUpText:      { color: colors.yellow, fontWeight: '900', fontSize: 16, textAlign: 'center' },
});

const coverStyles = StyleSheet.create({
  screen:    { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  icon:      { fontSize: 68, marginBottom: 14 },
  title:     { color: colors.yellow, fontSize: 24, fontWeight: '900', textAlign: 'center', marginBottom: 10 },
  sub:       { color: colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  scoreRow:  { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 36 },
  scoreBox:  { alignItems: 'center', backgroundColor: colors.bg2, borderRadius: 14, borderWidth: 2, padding: 16, minWidth: 110 },
  scoreName: { fontWeight: '800', fontSize: 13, marginBottom: 4 },
  scoreVal:  { color: colors.text, fontWeight: '900', fontSize: 22 },
  readyBtn:  { backgroundColor: colors.red, paddingVertical: 15, paddingHorizontal: 36, borderRadius: 16, shadowColor: colors.red, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  readyBtnText: { color: '#fff', fontWeight: '900', fontSize: 17 },
});
