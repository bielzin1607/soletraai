// ============================================================
// Gerador de questões matemáticas com texto falado em pt-BR
// Retorna { expression, spoken, answer }
//   expression → exibido na tela  (ex: "3 + 7 = ?")
//   spoken     → falado via TTS   (ex: "Quanto é três mais sete?")
//   answer     → string do número (ex: "10")
// ============================================================

const ONES = [
  'zero','um','dois','três','quatro','cinco','seis','sete','oito','nove',
  'dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove',
];
const TENS     = ['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
const HUNDREDS = ['','cento','duzentos','trezentos','quatrocentos','quinhentos',
                  'seiscentos','setecentos','oitocentos','novecentos'];

function numWords(n) {
  if (n < 0)    return `menos ${numWords(-n)}`;
  if (n === 0)  return 'zero';
  if (n === 100) return 'cem';
  if (n < 20)   return ONES[n];
  if (n < 100) {
    const t = Math.floor(n / 10), o = n % 10;
    return o === 0 ? TENS[t] : `${TENS[t]} e ${ONES[o]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100), rest = n % 100;
    return rest === 0 ? HUNDREDS[h] : `${HUNDREDS[h]} e ${numWords(rest)}`;
  }
  return String(n); // fallback para números maiores
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Frações simples com nome falado
const FRACTIONS = [
  { num: 1, den: 2, spoken: 'um meio',      base: 2 },
  { num: 1, den: 3, spoken: 'um terço',     base: 3 },
  { num: 2, den: 3, spoken: 'dois terços',  base: 3 },
  { num: 1, den: 4, spoken: 'um quarto',    base: 4 },
  { num: 3, den: 4, spoken: 'três quartos', base: 4 },
  { num: 1, den: 5, spoken: 'um quinto',    base: 5 },
  { num: 2, den: 5, spoken: 'dois quintos', base: 5 },
  { num: 4, den: 5, spoken: 'quatro quintos', base: 5 },
];

// Percentagens com base que garante resposta inteira
const PERCENTAGES_MEDIO = [
  { pct: 10, base: 10 },  // 10% de (n×10)
  { pct: 20, base: 5  },  // 20% de (n×5)
  { pct: 25, base: 4  },  // 25% de (n×4)
  { pct: 50, base: 2  },  // 50% de (n×2)
];

const PERCENTAGES_DIFICIL = [
  { pct: 15, base: 20 },  // 15% de (n×20)
  { pct: 30, base: 10 },  // 30% de (n×10)
  { pct: 35, base: 20 },  // 35% de (n×20)
  { pct: 40, base: 5  },  // 40% de (n×5)
  { pct: 60, base: 5  },  // 60% de (n×5)
  { pct: 75, base: 4  },  // 75% de (n×4)
];

// ──────────────────────────────────────────────────────────────────────────────
export function generateMathQuestion(difficulty) {
  let a, b, c, d, answer, expression, spoken;

  switch (difficulty) {
    // ── FÁCIL: adição e subtração simples (1–15) ────────────────────────────
    case 'facil': {
      const useAdd = Math.random() < 0.55;
      a = rand(1, 15);
      b = useAdd ? rand(1, 15) : rand(1, a);
      answer     = useAdd ? a + b : a - b;
      expression = `${a} ${useAdd ? '+' : '−'} ${b} = ?`;
      spoken     = `Quanto é ${numWords(a)} ${useAdd ? 'mais' : 'menos'} ${numWords(b)}?`;
      break;
    }

    // ── MÉDIO: +, −, ×, ÷, % ────────────────────────────────────────────────
    case 'medio': {
      const type = rand(0, 4);
      if (type === 0) {
        a = rand(10, 80); b = rand(10, 80);
        answer = a + b;
        expression = `${a} + ${b} = ?`;
        spoken = `Quanto é ${numWords(a)} mais ${numWords(b)}?`;
      } else if (type === 1) {
        a = rand(20, 100); b = rand(1, a - 1);
        answer = a - b;
        expression = `${a} − ${b} = ?`;
        spoken = `Quanto é ${numWords(a)} menos ${numWords(b)}?`;
      } else if (type === 2) {
        a = rand(2, 12); b = rand(2, 12);
        answer = a * b;
        expression = `${a} × ${b} = ?`;
        spoken = `Quanto é ${numWords(a)} vezes ${numWords(b)}?`;
      } else if (type === 3) {
        b = rand(2, 10); answer = rand(2, 12); a = b * answer;
        expression = `${a} ÷ ${b} = ?`;
        spoken = `Quanto é ${numWords(a)} dividido por ${numWords(b)}?`;
      } else {
        // porcentagem simples (10%, 20%, 25%, 50%)
        const p = PERCENTAGES_MEDIO[rand(0, PERCENTAGES_MEDIO.length - 1)];
        const n = rand(1, 10);
        b = n * p.base;
        answer = Math.round(b * p.pct / 100);
        expression = `${p.pct}% de ${b} = ?`;
        spoken = `Quanto é ${numWords(p.pct)} por cento de ${numWords(b)}?`;
      }
      break;
    }

    // ── DIFÍCIL: expressões de dois passos, potências, frações, % avançado ──
    case 'dificil': {
      const type = rand(0, 3);
      if (type === 0) {
        // a + b × c  (precedência de operações)
        a = rand(2, 20); b = rand(2, 9); c = rand(2, 9);
        answer = a + b * c;
        expression = `${a} + ${b} × ${c} = ?`;
        spoken = `Quanto é ${numWords(a)} mais ${numWords(b)} vezes ${numWords(c)}?`;
      } else if (type === 1) {
        // (a + b) × c
        a = rand(2, 15); b = rand(2, 15); c = rand(2, 9);
        answer = (a + b) * c;
        expression = `(${a} + ${b}) × ${c} = ?`;
        spoken = `Quanto é a soma de ${numWords(a)} e ${numWords(b)}, vezes ${numWords(c)}?`;
      } else if (type === 2) {
        // a²
        a = rand(2, 20);
        answer = a * a;
        expression = `${a}² = ?`;
        spoken = `Quanto é ${numWords(a)} ao quadrado?`;
      } else {
        // fração de um número  OU  percentagem avançada (50/50)
        if (Math.random() < 0.5) {
          // Fração simples: (num/den) de b
          const fr = FRACTIONS[rand(0, FRACTIONS.length - 1)];
          const n = rand(2, 8);
          b = n * fr.base;
          answer = Math.round((b * fr.num) / fr.den);
          expression = `${fr.num}/${fr.den} de ${b} = ?`;
          spoken = `Quanto é ${fr.spoken} de ${numWords(b)}?`;
        } else {
          // Percentagem avançada (15%, 30%, 35%, 40%, 60%, 75%)
          const p = PERCENTAGES_DIFICIL[rand(0, PERCENTAGES_DIFICIL.length - 1)];
          const n = rand(1, 5);
          b = n * p.base;
          answer = Math.round(b * p.pct / 100);
          expression = `${p.pct}% de ${b} = ?`;
          spoken = `Quanto é ${numWords(p.pct)} por cento de ${numWords(b)}?`;
        }
      }
      break;
    }

    // ── EXPERT: três operandos, cubo, expressões mistas, raiz quadrada ───────
    case 'expert':
    default: {
      const type = rand(0, 3);
      if (type === 0) {
        // (a + b) × c − d
        a = rand(5, 20); b = rand(5, 20); c = rand(2, 9); d = rand(1, 30);
        answer = (a + b) * c - d;
        expression = `(${a} + ${b}) × ${c} − ${d} = ?`;
        spoken = `Quanto é a soma de ${numWords(a)} e ${numWords(b)}, multiplicado por ${numWords(c)}, menos ${numWords(d)}?`;
      } else if (type === 1) {
        // a³
        a = rand(2, 10);
        answer = a ** 3;
        expression = `${a}³ = ?`;
        spoken = `Quanto é ${numWords(a)} ao cubo?`;
      } else if (type === 2) {
        // a × b + c × d
        a = rand(2, 12); b = rand(2, 12); c = rand(2, 9); d = rand(2, 9);
        answer = a * b + c * d;
        expression = `${a} × ${b} + ${c} × ${d} = ?`;
        spoken = `Quanto é ${numWords(a)} vezes ${numWords(b)}, mais ${numWords(c)} vezes ${numWords(d)}?`;
      } else {
        // raiz quadrada de um quadrado perfeito (2² a 20²)
        a = rand(2, 20);
        const sq = a * a;
        answer = a;
        expression = `√${sq} = ?`;
        spoken = `Quanto é a raiz quadrada de ${numWords(sq)}?`;
      }
      break;
    }
  }

  return { expression, spoken, answer: String(answer) };
}
