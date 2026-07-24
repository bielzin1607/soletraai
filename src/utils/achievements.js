import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACHIEVEMENTS } from '../data/achievements';

const KEY = 'soletrando_achievements_v1';

const DEFAULT_DATA = {
  unlockedIds: [],
  unlockedAt: {},
  stats: {
    totalGames: 0,
    totalCorrect: 0,
    spellingCorrect: 0,
    mathCorrect: 0,
    triviaCorrect: 0,
    gameTypesPlayed: [],    // ['spelling','math','trivia']
    maxComboEver: 0,
    maxScoreEver: 0,
    perfectGames: 0,
    difficilGames: 0,
    expertGames: 0,
    survivalMaxCorrect: 0,
    timeAttackMaxCorrect: 0,
    battleWins: 0,
    fastAnswers: 0,         // respostas com timeLeft >= 8
  },
};

// ── Storage helpers ───────────────────────────────────────────────────────────
async function load() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    // Merge with defaults so new stat keys always exist
    return {
      ...DEFAULT_DATA,
      ...parsed,
      stats: { ...DEFAULT_DATA.stats, ...(parsed.stats ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

async function save(data) {
  try { await AsyncStorage.setItem(KEY, JSON.stringify(data)); } catch {}
}

// ── Check which achievements are newly earned ─────────────────────────────────
function findNewAchievements(data) {
  const { stats, unlockedIds } = data;
  const newIds = [];

  const chk = (id, cond) => {
    if (!unlockedIds.includes(id) && cond) newIds.push(id);
  };

  chk('first_correct',  stats.totalCorrect >= 1);
  chk('first_game',     stats.totalGames   >= 1);

  chk('combo_3',        stats.maxComboEver >= 3);
  chk('combo_5',        stats.maxComboEver >= 5);
  chk('combo_10',       stats.maxComboEver >= 10);
  chk('combo_20',       stats.maxComboEver >= 20);

  chk('score_100',      stats.maxScoreEver >= 100);
  chk('score_500',      stats.maxScoreEver >= 500);
  chk('score_1000',     stats.maxScoreEver >= 1000);

  chk('no_errors',      stats.perfectGames >= 1);
  chk('speed_demon',    stats.fastAnswers  >= 5);

  chk('beat_dificil',   stats.difficilGames >= 1);
  chk('beat_expert',    stats.expertGames   >= 1);

  chk('survival_10',    stats.survivalMaxCorrect  >= 10);
  chk('timeattack_15',  stats.timeAttackMaxCorrect >= 15);
  chk('battle_win',     stats.battleWins >= 1);

  chk('games_10',       stats.totalGames >= 10);
  chk('games_50',       stats.totalGames >= 50);

  chk('spelling_20',    stats.spellingCorrect >= 20);
  chk('math_10',        stats.mathCorrect     >= 10);
  chk('trivia_10',      stats.triviaCorrect   >= 10);

  chk('all_modes',      (stats.gameTypesPlayed ?? []).length >= 3);

  return newIds;
}

function unlock(data, ids) {
  const now = new Date().toISOString();
  data.unlockedIds = [...data.unlockedIds, ...ids];
  ids.forEach(id => { data.unlockedAt[id] = now; });
}

function idsToObjects(ids) {
  return ids.map(id => ACHIEVEMENTS.find(a => a.id === id)).filter(Boolean);
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Call at the end of every game.
 * Returns array of newly unlocked achievement objects.
 */
export async function processGameEnd({
  gameType,          // 'spelling' | 'math' | 'trivia'
  mode,              // 'solo' | 'timeattack' | 'battle' | 'survival'
  difficulty,        // 'facil' | 'medio' | 'dificil' | 'expert'
  score    = 0,
  p1Score  = 0,
  p2Score  = 0,
  correctCount = 0,
  wrongCount   = 0,
}) {
  const data = await load();
  const s = data.stats;

  // Update cumulative stats
  s.totalGames   += 1;
  s.totalCorrect += correctCount;

  if (gameType === 'spelling') s.spellingCorrect += correctCount;
  if (gameType === 'math')     s.mathCorrect     += correctCount;
  if (gameType === 'trivia')   s.triviaCorrect   += correctCount;

  if (!s.gameTypesPlayed.includes(gameType)) s.gameTypesPlayed.push(gameType);

  const gameScore = mode === 'battle' ? Math.max(p1Score, p2Score) : score;
  if (gameScore > s.maxScoreEver) s.maxScoreEver = gameScore;

  if (wrongCount === 0 && correctCount > 0) s.perfectGames += 1;

  if (difficulty === 'dificil') s.difficilGames += 1;
  if (difficulty === 'expert')  s.expertGames   += 1;

  if (mode === 'survival'   && correctCount > s.survivalMaxCorrect)    s.survivalMaxCorrect   = correctCount;
  if (mode === 'timeattack' && correctCount > s.timeAttackMaxCorrect)  s.timeAttackMaxCorrect = correctCount;

  if (mode === 'battle') {
    // Battle is considered a win if one side clearly won
    if (p1Score !== p2Score) s.battleWins += 1;
  }

  const newIds = findNewAchievements(data);
  if (newIds.length) unlock(data, newIds);

  await save(data);
  return idsToObjects(newIds);
}

/**
 * Call inside onCorrect() whenever combo changes.
 * Returns array of newly unlocked combo achievements.
 */
export async function processCombo(combo) {
  const data = await load();
  if (combo <= data.stats.maxComboEver) return []; // nothing new

  data.stats.maxComboEver = combo;

  const newIds = findNewAchievements(data).filter(id => id.startsWith('combo_'));
  if (newIds.length) unlock(data, newIds);

  await save(data);
  return idsToObjects(newIds);
}

/**
 * Call inside onCorrect() with the timeLeft at moment of submit.
 * Returns array of newly unlocked speed achievements.
 */
export async function processSpeed(timeLeft) {
  if (timeLeft < 8) return [];

  const data = await load();
  data.stats.fastAnswers = (data.stats.fastAnswers ?? 0) + 1;

  const newIds = findNewAchievements(data).filter(id => id === 'speed_demon');
  if (newIds.length) unlock(data, newIds);

  await save(data);
  return idsToObjects(newIds);
}

/**
 * Returns all achievements with unlocked status for the Achievements screen.
 */
export async function getAllAchievements() {
  const data = await load();
  return ACHIEVEMENTS.map(a => ({
    ...a,
    unlocked:   data.unlockedIds.includes(a.id),
    unlockedAt: data.unlockedAt[a.id] ?? null,
  }));
}

/**
 * Returns the player stats object.
 */
export async function getStats() {
  const data = await load();
  return data.stats;
}

/**
 * Reset everything (for testing / debug).
 */
export async function resetAchievements() {
  await AsyncStorage.removeItem(KEY);
}
