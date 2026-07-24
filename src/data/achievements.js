// ============================================================
// Definição das conquistas do jogo
// rarity: 'common' | 'uncommon' | 'rare' | 'epic'
// ============================================================

export const RARITY_LABEL = {
  common:   'Comum',
  uncommon: 'Incomum',
  rare:     'Raro',
  epic:     'Épico',
};

export const RARITY_COLOR = {
  common:   '#8888aa',
  uncommon: '#118ab2',
  rare:     '#c860e0',
  epic:     '#ffd166',
};

export const ACHIEVEMENTS = [
  // ── Primeiros Passos ──────────────────────────────────────
  {
    id: 'first_correct',
    icon: '🎯',
    title: 'Primeira Acerto',
    desc: 'Acerte sua primeira questão em qualquer jogo',
    rarity: 'common',
  },
  {
    id: 'first_game',
    icon: '🎮',
    title: 'Bem-vindo!',
    desc: 'Complete sua primeira partida',
    rarity: 'common',
  },

  // ── Combo ─────────────────────────────────────────────────
  {
    id: 'combo_3',
    icon: '🔥',
    title: 'Em Chamas',
    desc: 'Faça um combo de 3 acertos seguidos',
    rarity: 'common',
  },
  {
    id: 'combo_5',
    icon: '💥',
    title: 'Imparável',
    desc: 'Faça um combo de 5 acertos seguidos',
    rarity: 'uncommon',
  },
  {
    id: 'combo_10',
    icon: '⚡',
    title: 'Relâmpago',
    desc: 'Faça um combo de 10 acertos seguidos',
    rarity: 'rare',
  },
  {
    id: 'combo_20',
    icon: '🌪️',
    title: 'Furacão',
    desc: 'Faça um combo de 20 acertos seguidos',
    rarity: 'epic',
  },

  // ── Pontuação ─────────────────────────────────────────────
  {
    id: 'score_100',
    icon: '💯',
    title: 'Centena',
    desc: 'Alcance 100 pontos em uma única partida',
    rarity: 'common',
  },
  {
    id: 'score_500',
    icon: '⭐',
    title: 'Astro',
    desc: 'Alcance 500 pontos em uma única partida',
    rarity: 'uncommon',
  },
  {
    id: 'score_1000',
    icon: '👑',
    title: 'Rei do Jogo',
    desc: 'Alcance 1000 pontos em uma única partida',
    rarity: 'epic',
  },

  // ── Precisão ──────────────────────────────────────────────
  {
    id: 'no_errors',
    icon: '✨',
    title: 'Impecável',
    desc: 'Termine uma partida sem cometer nenhum erro',
    rarity: 'uncommon',
  },
  {
    id: 'speed_demon',
    icon: '🚀',
    title: 'Velocista',
    desc: 'Responda 5 questões com mais de 8s restantes',
    rarity: 'rare',
  },

  // ── Dificuldade ───────────────────────────────────────────
  {
    id: 'beat_dificil',
    icon: '💪',
    title: 'Desafiador',
    desc: 'Complete uma partida no nível Difícil',
    rarity: 'uncommon',
  },
  {
    id: 'beat_expert',
    icon: '🏆',
    title: 'Expert',
    desc: 'Complete uma partida no nível Expert',
    rarity: 'rare',
  },

  // ── Modos ─────────────────────────────────────────────────
  {
    id: 'survival_10',
    icon: '💀',
    title: 'Sobrevivente',
    desc: 'Acerte 10 questões no modo Sobrevivência',
    rarity: 'uncommon',
  },
  {
    id: 'timeattack_15',
    icon: '⏱️',
    title: 'Contra o Relógio',
    desc: 'Acerte 15 questões no modo Time Attack',
    rarity: 'uncommon',
  },
  {
    id: 'battle_win',
    icon: '⚔️',
    title: 'Guerreiro',
    desc: 'Vença uma partida no modo Batalha',
    rarity: 'uncommon',
  },

  // ── Partidas jogadas ──────────────────────────────────────
  {
    id: 'games_10',
    icon: '🎲',
    title: 'Dedicado',
    desc: 'Jogue 10 partidas no total',
    rarity: 'common',
  },
  {
    id: 'games_50',
    icon: '🏅',
    title: 'Veterano',
    desc: 'Jogue 50 partidas no total',
    rarity: 'rare',
  },

  // ── Tipo de jogo ──────────────────────────────────────────
  {
    id: 'spelling_20',
    icon: '🔤',
    title: 'Soletrador',
    desc: 'Acerte 20 palavras no Soletrando',
    rarity: 'common',
  },
  {
    id: 'math_10',
    icon: '🔢',
    title: 'Calculista',
    desc: 'Acerte 10 expressões matemáticas',
    rarity: 'common',
  },
  {
    id: 'trivia_10',
    icon: '🧠',
    title: 'Sábio',
    desc: 'Acerte 10 perguntas de trivia',
    rarity: 'common',
  },
  {
    id: 'all_modes',
    icon: '🎭',
    title: 'Eclético',
    desc: 'Jogue nos 3 tipos de jogo diferentes',
    rarity: 'uncommon',
  },
];
