export const colors = {
  red:    '#e63946',
  orange: '#f4a261',
  yellow: '#ffd166',
  green:  '#06d6a0',
  blue:   '#118ab2',
  purple: '#c860e0',
  bg:     '#0f0f1a',
  bg2:    '#1a1a2e',
  bg3:    '#252540',
  text:   '#f1f1f5',
  muted:  '#8888aa',
  border: '#33334a',
};

export const DIFF_CONFIG = {
  facil: {
    label: 'Fácil',
    emoji: '🌱',
    stars: '★☆☆☆',
    basePoints: 10,
    answerTime: 25,
    maxListens: 99,
    color: colors.green,
  },
  medio: {
    label: 'Médio',
    emoji: '🔥',
    stars: '★★☆☆',
    basePoints: 20,
    answerTime: 20,
    maxListens: 3,
    color: colors.yellow,
  },
  dificil: {
    label: 'Difícil',
    emoji: '💪',
    stars: '★★★☆',
    basePoints: 35,
    answerTime: 15,
    maxListens: 2,
    color: colors.orange,
  },
  expert: {
    label: 'Expert',
    emoji: '🎓',
    stars: '★★★★',
    basePoints: 60,
    answerTime: 10,
    maxListens: 1,
    color: colors.red,
  },
};

export const MODE_CONFIG = {
  solo:        { label: 'Solo',          emoji: '🧠', desc: 'Pratique sozinho, sem pressão' },
  timeattack:  { label: 'Time Attack',   emoji: '⚡', desc: '60s para acertar o máximo' },
  battle:      { label: 'Batalha Local', emoji: '⚔️', desc: '2 jogadores, vez a vez' },
  survival:    { label: 'Sobrevivência', emoji: '💀', desc: 'Erre 3x e perdeu tudo' },
  progressivo: { label: 'Progressivo',   emoji: '📈', desc: 'Nível aumenta a cada 5 acertos' },
};
