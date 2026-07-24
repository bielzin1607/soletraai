import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { colors, DIFF_CONFIG } from '../constants/theme';
import { pickTrivia, normalizeTriviaAnswer } from '../data/trivia';
import { speakPhrase, speakSuccess, stopSpeech } from '../utils/speech';
import CustomKeyboard from '../components/CustomKeyboard';
import NumericKeyboard from '../components/NumericKeyboard';
import AchievementToast from '../components/AchievementToast';
import useGameAchievements from '../hooks/useGameAchievements';

// ── Timer Circle ─────────────────────────────────────────────────────────────
const R = 30, CIRC = 2 * Math.PI * R;
function TimerCircle({ timeLeft, totalTime }) {
  const pct    = totalTime > 0 ? timeLeft / totalTime : 0;
  const offset = CIRC * (1 - pct);
  const stroke = pct > 0.5 ? colors.green : pct > 0.25 ? colors.yellow : colors.red;
  return (
    <View style={{ width: 72, height: 72, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={72} height={72} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={36} cy={36} r={R} fill="none" stroke={colors.bg3} strokeWidth={6} />
        <Circle cx={36} cy={36} r={R} fill="none" stroke={stroke} strokeWidth={6}
          strokeDasharray={`${CIRC} ${CIRC}`} strokeDashoffset={offset} strokeLinecap="round" />
      </Svg>
      <Text style={{ position: 'absolute', fontSize: 20, fontWeight: '900',
        color: pct <= 0.25 ? colors.red : colors.text }}>{timeLeft}</Text>
    </View>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
const PROG_LEVELS = ['facil', 'medio', 'dificil', 'expert'];
const PROG_LEVEL_NAMES = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', expert: 'Expert' };

export default function TriviaGameScreen({ navigation, route }) {
  const { mode, difficulty, rounds, p1Name, p2Name, soundEnabled, category = 'all' } = route.params;
  const insets = useSafeAreaInsets();
  const { toastQueue, consumeToast, reportCorrect, reportGameEnd } = useGameAchievements();

  // ── Progressivo ──
  const [progLevelIdx, setProgLevelIdx] = useState(0);
  const [progCombo,    setProgCombo]    = useState(0);
  const [levelUpMsg,   setLevelUpMsg]   = useState('');
  const progLevelIdxRef = useRef(0);
  const progComboRef    = useRef(0);
  const effectiveDifficulty = mode === 'progressivo' ? PROG_LEVELS[progLevelIdx] : difficulty;
  const cfg = DIFF_CONFIG[effectiveDifficulty];

  // ── State ──
  const [phase,          setPhase]          = useState('init');
  const [question,       setQuestion]       = useState(null);
  const [typed,          setTyped]          = useState('');
  const [timeLeft,       setTimeLeft]       = useState(cfg.answerTime);
  const [listenCount,    setListenCount]    = useState(0);
  const [isSpeaking,     setIsSpeaking]     = useState(false);
  const [lastResult,     setLastResult]     = useState(null);
  const [score,          setScore]          = useState(0);
  const [p1Score,        setP1Score]        = useState(0);
  const [p2Score,        setP2Score]        = useState(0);
  const [round,          setRound]          = useState(1);
  const [currentPlayer,  setCurrentPlayer]  = useState(1);
  const [combo,          setCombo]          = useState(0);
  const [lives,          setLives]          = useState(3);
  const [globalTime,     setGlobalTime]     = useState(60);
  const [correctCount,   setCorrectCount]   = useState(0);
  const [wrongCount,     setWrongCount]     = useState(0);
  const [skipCount,      setSkipCount]      = useState(0);
  const [maxCombo,       setMaxCombo]       = useState(0);
  const [showAnswer,     setShowAnswer]     = useState(false);

  // ── Refs ──
  const timerRef       = useRef(null);
  const globalTimerRef = useRef(null);
  const questionRef    = useRef(null);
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
  // IDs usados por dificuldade (chave = nível) — no modo progressivo o pool
  // muda de dificuldade, então os índices não podem ser compartilhados entre níveis
  const usedIdsRef     = useRef({ facil: [], medio: [], dificil: [], expert: [] });
  const shakeAnim      = useRef(new Animated.Value(0)).current;
  const speakerPulse   = useRef(new Animated.Value(1)).current;
  const pulseLoop      = useRef(null);
  const aliveRef       = useRef(true);

  const syncPhase = (p) => { phaseRef.current = p; setPhase(p); };

  const triggerShake = () =>
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 50, useNativeDriver: true }),
    ]).start();

  const startPulse = () => {
    pulseLoop.current?.stop();
    pulseLoop.current = Animated.loop(Animated.sequence([
      Animated.timing(speakerPulse, { toValue: 1.13, duration: 700, useNativeDriver: true }),
      Animated.timing(speakerPulse, { toValue: 1,    duration: 700, useNativeDriver: true }),
    ]));
    pulseLoop.current.start();
  };
  const stopPulse = () => {
    pulseLoop.current?.stop();
    Animated.timing(speakerPulse, { toValue: 1, duration: 150, useNativeDriver: true }).start();
  };

  const haptic = (type) => {
    if (!soundEnabled) return;
    if (type === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (type === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // ── Timers ──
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
        if (phaseRef.current === 'typing' || phaseRef.current === 'listening') onTimeout();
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

  // ── Next question ──
  const getNextQuestion = useCallback(() => {
    const lvl = mode === 'progressivo' ? PROG_LEVELS[progLevelIdxRef.current] : difficulty;
    const item = pickTrivia(lvl, usedIdsRef.current[lvl], category);
    usedIdsRef.current = { ...usedIdsRef.current, [lvl]: [...usedIdsRef.current[lvl], item.id] };
    questionRef.current = item;
    return item;
  }, [difficulty, category]);

  // ── Speak question ──
  const doSpeak = (q) => {
    if (!aliveRef.current || !q) return;
    setIsSpeaking(true);
    stopPulse();
    setListenCount(c => c + 1);
    const onDone = () => {
      if (!aliveRef.current) return;
      setIsSpeaking(false);
      startPulse();
      if (phaseRef.current === 'listening') { syncPhase('typing'); startWordTimer(); }
    };
    speakPhrase('A pergunta é: ' + q.q, { lang: 'pt', onDone, onError: onDone });
  };

  // ── Start round ──
  const startRound = useCallback(() => {
    if (!aliveRef.current) return;
    const q = getNextQuestion();
    setQuestion(q);
    setTyped('');
    setListenCount(0);
    setLastResult(null);
    setShowAnswer(false);
    setTimeLeft(cfg.answerTime);
    timeLeftRef.current = cfg.answerTime;
    syncPhase('listening');
    startPulse();
    if (mode !== 'battle') setTimeout(() => doSpeak(q), 300);
  }, [getNextQuestion, mode, cfg.answerTime]);

  const handleListenAgain = () => {
    if (isSpeaking) return;
    if (cfg.maxListens !== 99 && listenCount >= cfg.maxListens) return;
    doSpeak(questionRef.current);
  };

  // ── Keyboard ──
  const handleKey = (key) => {
    if (phaseRef.current !== 'typing') return;
    setTyped(prev => prev + key);
  };
  const handleBackspace = () => {
    if (phaseRef.current !== 'typing') return;
    setTyped(prev => prev.slice(0, -1));
  };

  // ── Submit ──
  const handleSubmit = () => {
    if (phaseRef.current !== 'typing') return;
    if (!typed.trim()) return;
    clearWordTimer();
    const correct = normalizeTriviaAnswer(typed) === normalizeTriviaAnswer(questionRef.current.a);
    if (correct) onCorrect();
    else         onWrong();
  };

  const handleSkip = () => {
    if (phaseRef.current !== 'typing' && phaseRef.current !== 'listening') return;
    clearWordTimer(); stopSpeech();
    skipRef.current += 1; setSkipCount(skipRef.current);
    comboRef.current = 0; setCombo(0);
    setShowAnswer(true);
    setLastResult('skip'); syncPhase('reviewing');
    haptic('error');
    setTimeout(afterRound, 2000);
  };

  // ── Results ──
  const onCorrect = () => {
    haptic('success');
    const newCombo = comboRef.current + 1;
    comboRef.current = newCombo; setCombo(newCombo);
    if (newCombo > maxComboRef.current) { maxComboRef.current = newCombo; setMaxCombo(newCombo); }
    correctRef.current += 1; setCorrectCount(correctRef.current);
    setLastResult('correct'); syncPhase('reviewing');
    const bonus = Math.floor(timeLeftRef.current * 0.5);
    const comboBonus = newCombo > 1 ? (newCombo - 1) * 5 : 0;
    const earned = cfg.basePoints + bonus + comboBonus;
    if (mode === 'battle') {
      if (currentPlayer === 1) { p1ScoreRef.current += earned; setP1Score(p1ScoreRef.current); }
      else                     { p2ScoreRef.current += earned; setP2Score(p2ScoreRef.current); }
    } else { scoreRef.current += earned; setScore(scoreRef.current); }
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
        setLevelUpMsg(`🎉 Subiu para ${PROG_LEVEL_NAMES[PROG_LEVELS[newLvl]]}!`);
        setTimeout(() => setLevelUpMsg(''), 2500);
      }
    }

    let advanced = false;
    const advance = () => { if (!advanced) { advanced = true; afterRound(); } };
    speakSuccess(newCombo, { lang: 'pt', onDone: advance, onError: advance });
    setTimeout(advance, 5000);
  };

  const onWrong = () => {
    haptic('error'); triggerShake();
    comboRef.current = 0; setCombo(0);
    wrongRef.current += 1; setWrongCount(wrongRef.current);
    setLastResult('wrong'); syncPhase('reviewing');
    setShowAnswer(true);
    if (mode === 'survival') {
      setLives(l => { const nl = l - 1; if (nl <= 0) { setTimeout(finishGame, 1700); return 0; } return nl; });
    }
    setTimeout(afterRound, 2200);
  };

  const onTimeout = () => {
    haptic('error'); triggerShake();
    comboRef.current = 0; setCombo(0);
    wrongRef.current += 1; setWrongCount(wrongRef.current);
    setLastResult('timeout'); syncPhase('reviewing'); stopSpeech();
    setShowAnswer(true);
    if (mode === 'survival') {
      setLives(l => { const nl = l - 1; if (nl <= 0) { setTimeout(finishGame, 1700); return 0; } return nl; });
    }
    setTimeout(afterRound, 2200);
  };

  const afterRound = useCallback(() => {
    if (!aliveRef.current) return;
    if (mode === 'battle') {
      if (currentPlayer === 1) { setCurrentPlayer(2); syncPhase('cover'); }
      else {
        setCurrentPlayer(1);
        const next = roundRef.current + 1; roundRef.current = next; setRound(next);
        if (next > rounds) { finishGame(); return; }
        syncPhase('cover');
      }
    } else {
      const next = roundRef.current + 1; roundRef.current = next; setRound(next);
      startRound();
    }
  }, [mode, currentPlayer, rounds, startRound]);

  const finishGame = useCallback(async () => {
    if (!aliveRef.current) return;
    clearWordTimer();
    if (globalTimerRef.current) clearInterval(globalTimerRef.current);
    stopSpeech(); syncPhase('gameover');
    const newAchievements = await reportGameEnd({
      gameType: 'trivia', mode, difficulty,
      score: scoreRef.current, p1Score: p1ScoreRef.current, p2Score: p2ScoreRef.current,
      correctCount: correctRef.current, wrongCount: wrongRef.current,
    });
    navigation.navigate('Results', {
      mode, difficulty, gameType: 'trivia',
      score: scoreRef.current, p1Score: p1ScoreRef.current, p2Score: p2ScoreRef.current,
      p1Name, p2Name,
      correctCount: correctRef.current, wrongCount: wrongRef.current,
      skipCount: skipRef.current, maxCombo: maxComboRef.current, round: roundRef.current,
      newAchievements,
    });
  }, [mode, difficulty, p1Name, p2Name, reportGameEnd]);

  useEffect(() => {
    aliveRef.current = true;
    if (mode === 'battle') syncPhase('cover');
    else { startRound(); if (mode === 'timeattack') startGlobalTimer(); }
    return () => {
      aliveRef.current = false;
      clearWordTimer();
      if (globalTimerRef.current) clearInterval(globalTimerRef.current);
      stopSpeech();
      pulseLoop.current?.stop();
    };
  }, []);

  // ── Derived ──
  const canListen    = cfg.maxListens === 99 || listenCount < cfg.maxListens;
  const isTyping     = phase === 'typing';
  const isListening  = phase === 'listening';
  const isReviewing  = phase === 'reviewing';
  const currentPlayerName = currentPlayer === 1 ? p1Name : p2Name;

  const topP1Label = mode === 'battle' ? p1Name : 'PONTOS';
  const topP2Label = mode === 'battle' ? p2Name : mode === 'timeattack' ? '⏱ TEMPO' : mode === 'survival' ? '❤️ VIDAS' : 'RODADA';
  const topP1Value = mode === 'battle' ? p1Score : score;
  const topP2Value = mode === 'battle' ? p2Score : mode === 'timeattack' ? globalTime : mode === 'survival' ? lives : round;

  // Letter count hint (non-space chars in answer)
  const answerLetterCount = question
    ? question.a.replace(/\s/g, '').length
    : 0;
  const answerWordCount = question
    ? question.a.trim().split(/\s+/).length
    : 0;
  const isNumericAnswer = question ? /^\d+$/.test(question.a.trim()) : false;
  const letterHint = question
    ? isNumericAnswer
      ? `${question.a.trim().length} dígito${question.a.trim().length !== 1 ? 's' : ''}`
      : answerWordCount > 1
        ? `${answerWordCount} palavras · ${question.a.trim().length} letras`
        : `${answerLetterCount} letra${answerLetterCount !== 1 ? 's' : ''}`
    : '';

  // ── Battle cover ──
  if (phase === 'cover') {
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

  // ── Main ──
  return (
    <View style={[s.screen, { paddingTop: insets.top + 8 }]}>

      {/* Conquistas toast */}
      <AchievementToast
        queue={toastQueue}
        onConsumed={consumeToast}
        topInset={insets.top + 8}
      />

      {/* Top Bar */}
      <View style={s.topBar}>
        <View style={s.infoBox}>
          <Text style={s.infoLabel}>{topP1Label}</Text>
          <Text style={[s.infoValue, mode === 'battle' && { color: colors.blue }]}>{topP1Value}</Text>
        </View>
        <TimerCircle timeLeft={timeLeft} totalTime={cfg.answerTime} />
        <View style={s.infoBox}>
          <Text style={s.infoLabel}>{topP2Label}</Text>
          <Text style={[s.infoValue, mode === 'battle' && { color: colors.purple }]}>{topP2Value}</Text>
        </View>
      </View>

      {/* Player banner (battle) */}
      {mode === 'battle' && (
        <View style={[s.playerBanner, currentPlayer === 1 ? s.bannerP1 : s.bannerP2]}>
          <Text style={[s.playerBannerText, { color: currentPlayer === 1 ? colors.blue : colors.purple }]}>
            {currentPlayer === 1 ? '👤' : '👥'} {currentPlayerName}
          </Text>
        </View>
      )}

      {/* Progressivo level indicator */}
      {mode === 'progressivo' && (
        <View style={s.progBar}>
          <Text style={s.progBarLevel}>📈 {PROG_LEVEL_NAMES[PROG_LEVELS[progLevelIdx]]}</Text>
          <View style={s.progBarDots}>
            {[0,1,2,3,4].map(i => (
              <View key={i} style={[s.progBarDot, i < progCombo && s.progBarDotFilled]} />
            ))}
          </View>
        </View>
      )}

      {/* Level-up banner */}
      {!!levelUpMsg && (
        <View style={s.levelUpBanner}>
          <Text style={s.levelUpText}>{levelUpMsg}</Text>
        </View>
      )}

      {/* Pergunta */}
      {question ? (
        <View style={s.questionBox}>
          <Text style={s.questionText}>{question.q}</Text>
          {!isReviewing && (
            <Text style={s.letterHint}>💡 {letterHint}</Text>
          )}
        </View>
      ) : (
        <View style={s.questionBox}>
          <Text style={[s.questionText, { opacity: 0.2, fontSize: 18 }]}>Carregando...</Text>
        </View>
      )}

      {/* Resposta digitada */}
      <Animated.View style={[s.answerWrap, { transform: [{ translateX: shakeAnim }] }]}>
        <View style={[s.answerBox,
          isReviewing && lastResult === 'correct' && s.answerCorrect,
          isReviewing && lastResult !== 'correct' && lastResult !== null && s.answerWrong,
        ]}>
          <Text style={s.answerText} numberOfLines={2}>{typed || (isTyping ? '' : '—')}</Text>
          {typed.length === 0 && isTyping && <View style={s.cursor} />}
        </View>
        {isReviewing && showAnswer && question && (
          <Text style={s.correctAnswerHint}>Resposta: {question.a}</Text>
        )}
      </Animated.View>

      {/* Resultado */}
      {isReviewing && (
        <View style={[s.resultBadge, lastResult === 'correct' ? s.resultOk : s.resultErr]}>
          <Text style={s.resultIcon}>
            {lastResult === 'correct' ? '✅' : lastResult === 'timeout' ? '⏱' : lastResult === 'skip' ? '⏭' : '❌'}
          </Text>
          <View>
            <Text style={s.resultText}>
              {lastResult === 'correct'
                ? `Correto! +${cfg.basePoints + Math.floor(timeLeftRef.current * 0.5)}pts`
                : lastResult === 'skip' ? 'Pulado'
                : lastResult === 'timeout' ? 'Tempo esgotado!'
                : 'Resposta errada'}
            </Text>
            {combo > 1 && lastResult === 'correct' && (
              <Text style={s.comboText}>🔥 {combo}x COMBO!</Text>
            )}
          </View>
        </View>
      )}

      {/* Botão ouvir */}
      {(isListening || isTyping) && (
        <View style={s.speakerSection}>
          <Animated.View style={{ transform: [{ scale: speakerPulse }] }}>
            <TouchableOpacity
              style={[s.speakerBtn, isSpeaking && { backgroundColor: colors.orange },
                (!canListen && isTyping) && s.speakerBtnDisabled]}
              onPress={() => isListening ? doSpeak(questionRef.current) : handleListenAgain()}
              disabled={isSpeaking || (!canListen && isTyping)}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 36 }}>{isSpeaking ? '🔊' : '🔉'}</Text>
            </TouchableOpacity>
          </Animated.View>
          <Text style={s.speakerLabel}>
            {isSpeaking ? 'Ouvindo...'
              : isListening ? 'Toque para ouvir a pergunta'
              : canListen ? `Ouvir novamente (${cfg.maxListens === 99 ? '∞' : cfg.maxListens - listenCount}x)`
              : 'Sem tentativas restantes'}
          </Text>
        </View>
      )}

      {/* Pular / Sair */}
      {(isTyping || isListening) && (
        <View style={s.actionsRow}>
          <TouchableOpacity style={s.smallBtn} onPress={handleSkip} activeOpacity={0.8}>
            <Text style={s.smallBtnText}>⏭ Pular</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.smallBtn} onPress={() => {
            aliveRef.current = false;
            clearWordTimer();
            if (globalTimerRef.current) clearInterval(globalTimerRef.current);
            stopSpeech(); navigation.navigate('Menu');
          }}>
            <Text style={[s.smallBtnText, { color: colors.muted }]}>✕ Sair</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={s.keyboardWrap}>
        {isNumericAnswer ? (
          <NumericKeyboard
            onKey={handleKey}
            onBackspace={handleBackspace}
            onSubmit={handleSubmit}
            disabled={!isTyping}
            soundEnabled={soundEnabled}
            bottomInset={insets.bottom}
          />
        ) : (
          <CustomKeyboard
            onKey={handleKey}
            onBackspace={handleBackspace}
            onSubmit={handleSubmit}
            disabled={!isTyping}
            soundEnabled={soundEnabled}
            lang="pt"
            showSpaceBar={true}
            showSymbols={true}
            bottomInset={insets.bottom}
          />
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', paddingHorizontal: 12 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 480, marginBottom: 8 },
  infoBox: { backgroundColor: colors.bg2, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingVertical: 7, paddingHorizontal: 12, alignItems: 'center', minWidth: 78 },
  infoLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  infoValue: { color: colors.text, fontWeight: '900', fontSize: 20 },
  playerBanner: { width: '100%', maxWidth: 480, padding: 9, borderRadius: 10, marginBottom: 6, borderLeftWidth: 3 },
  bannerP1: { backgroundColor: 'rgba(17,138,178,0.12)', borderLeftColor: colors.blue },
  bannerP2: { backgroundColor: 'rgba(200,96,224,0.12)', borderLeftColor: colors.purple },
  playerBannerText: { fontWeight: '700', fontSize: 14 },

  questionBox: {
    width: '100%', maxWidth: 460,
    backgroundColor: colors.bg2,
    borderRadius: 16, borderWidth: 1, borderColor: colors.border,
    padding: 16, marginBottom: 10, minHeight: 72, justifyContent: 'center',
  },
  questionText: { color: colors.text, fontSize: 17, fontWeight: '700', textAlign: 'center', lineHeight: 24 },
  letterHint:   { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 6, fontWeight: '600' },

  answerWrap: { width: '100%', maxWidth: 420, alignItems: 'center', marginBottom: 6 },
  answerBox: {
    width: '100%', minHeight: 52, borderRadius: 14, borderWidth: 2, borderColor: colors.border,
    backgroundColor: colors.bg2, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8,
  },
  answerCorrect: { borderColor: colors.green, backgroundColor: 'rgba(6,214,160,0.08)' },
  answerWrong:   { borderColor: colors.red,   backgroundColor: 'rgba(230,57,70,0.08)' },
  answerText: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: 1, textAlign: 'center', flexShrink: 1 },
  cursor: { width: 2, height: 28, backgroundColor: colors.yellow, marginLeft: 4, borderRadius: 1 },
  correctAnswerHint: { color: colors.red, fontSize: 13, marginTop: 6, fontWeight: '700', textAlign: 'center' },

  resultBadge: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14, marginVertical: 4, maxWidth: 380 },
  resultOk:   { backgroundColor: 'rgba(6,214,160,0.12)', borderWidth: 1.5, borderColor: colors.green },
  resultErr:  { backgroundColor: 'rgba(230,57,70,0.12)',  borderWidth: 1.5, borderColor: colors.red },
  resultIcon: { fontSize: 22 },
  resultText: { color: colors.text, fontWeight: '800', fontSize: 15 },
  comboText:  { color: colors.orange, fontWeight: '900', fontSize: 13 },

  speakerSection: { alignItems: 'center', marginVertical: 6 },
  speakerBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', shadowColor: colors.blue, shadowOpacity: 0.5, shadowRadius: 14, elevation: 10 },
  speakerBtnDisabled: { backgroundColor: colors.bg3, shadowOpacity: 0 },
  speakerLabel: { color: colors.muted, fontSize: 12, marginTop: 5, fontWeight: '600', textAlign: 'center' },

  actionsRow: { flexDirection: 'row', gap: 8, width: '100%', maxWidth: 480, justifyContent: 'center', marginBottom: 4 },
  smallBtn: { backgroundColor: colors.bg2, borderRadius: 10, borderWidth: 1, borderColor: colors.border, paddingVertical: 8, paddingHorizontal: 14 },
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

const cover = StyleSheet.create({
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
