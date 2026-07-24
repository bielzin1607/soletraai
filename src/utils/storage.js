import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'soletrando_leaderboard';

export async function getLeaderboard() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveScore({ name, score, correct, mode, difficulty }) {
  try {
    const lb = await getLeaderboard();
    lb.push({
      name: name.trim() || 'Anônimo',
      score,
      correct,
      mode,
      difficulty,
      date: new Date().toLocaleDateString('pt-BR'),
    });
    lb.sort((a, b) => b.score - a.score);
    await AsyncStorage.setItem(KEY, JSON.stringify(lb.slice(0, 20)));
    return true;
  } catch {
    return false;
  }
}

export async function clearLeaderboard() {
  try {
    await AsyncStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
