// ============================================================
// Gera os ícones do GênioQuiz proceduralmente (sem depender de
// editor de imagem). Desenha um "?" dourado com brilho sobre o
// fundo escuro da marca.
//
//   assets/icon.png           1024x1024  (fundo + símbolo)  → iOS / fallback
//   assets/adaptive-icon.png  1024x1024  (só símbolo, fundo transparente,
//                                          dentro da zona segura) → Android
//   assets/splash-icon.png    1024x1024  (igual ao icon, p/ splash)
//
// Rodar:  node scripts/gen-icon.js
// ============================================================
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const SIZE = 1024;

// ── paleta ──────────────────────────────────────────────────
const BG_TOP    = [0x1b, 0x1b, 0x30];
const BG_BOTTOM = [0x0c, 0x0c, 0x15];
const GLOW      = [0xff, 0xd1, 0x66];
const MARK_TOP  = [0xff, 0xdc, 0x83];
const MARK_BOT  = [0xf2, 0xa2, 0x52];

// ── helpers ─────────────────────────────────────────────────
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const lerpC = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

// distância de ponto a segmento
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1e-9;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = clamp(t, 0, 1);
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// menor distância de um ponto a uma polilinha
function distPolyline(px, py, pts) {
  let d = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    d = Math.min(d, distSeg(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
  }
  return d;
}

// ── geometria do "?" (coordenadas normalizadas 0..1, y p/ baixo) ──
const HOOK = [
  [0.355, 0.300], [0.358, 0.232], [0.402, 0.186], [0.468, 0.168],
  [0.546, 0.177], [0.602, 0.218], [0.624, 0.286], [0.602, 0.348],
  [0.546, 0.388], [0.506, 0.432], [0.500, 0.500], [0.500, 0.560],
];
const DOT = [0.500, 0.662];
const STROKE_HALF = 0.047;  // metade da espessura do traço
const DOT_R       = 0.054;

// Renderiza o símbolo "?" num buffer, opcionalmente com fundo.
// scale/centra para caber na zona segura (adaptive).
function render({ withBackground, contentScale = 1.0 }) {
  const png = new PNG({ width: SIZE, height: SIZE });
  const cx0 = 0.5, cy0 = 0.5; // centro p/ escalar o conteúdo

  // pré-escala os pontos do símbolo
  const sc = (p) => [
    (cx0 + (p[0] - cx0) * contentScale) * SIZE,
    (cy0 + (p[1] - cy0) * contentScale) * SIZE,
  ];
  const hook = HOOK.map(sc);
  const dot  = sc(DOT);
  const strokeHalf = STROKE_HALF * contentScale * SIZE;
  const dotR       = DOT_R * contentScale * SIZE;

  // centro/raio do brilho
  const glowX = 0.5 * SIZE, glowY = 0.40 * SIZE, glowR = 0.46 * SIZE;

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const idx = (y * SIZE + x) << 2;

      let r, g, b, a;

      if (withBackground) {
        // gradiente vertical
        const tv = y / SIZE;
        let col = lerpC(BG_TOP, BG_BOTTOM, tv);
        // brilho radial atrás do símbolo
        const gd = Math.hypot(x - glowX, y - glowY) / glowR;
        const gi = Math.pow(clamp(1 - gd, 0, 1), 2) * 0.30;
        col = [
          clamp(col[0] + GLOW[0] * gi, 0, 255),
          clamp(col[1] + GLOW[1] * gi, 0, 255),
          clamp(col[2] + GLOW[2] * gi, 0, 255),
        ];
        r = col[0]; g = col[1]; b = col[2]; a = 255;
      } else {
        r = g = b = 0; a = 0; // transparente
      }

      // cobertura do símbolo (anti-aliasing analítico ~1.2px)
      const dHook = distPolyline(x, y, hook) - strokeHalf;
      const dDot  = Math.hypot(x - dot[0], y - dot[1]) - dotR;
      const dMark = Math.min(dHook, dDot);
      const cov = 1 - smooth(0, 1.4, dMark);

      if (cov > 0) {
        // cor do símbolo com leve gradiente vertical
        const ty = clamp((y / SIZE - 0.16) / 0.56, 0, 1);
        const mc = lerpC(MARK_TOP, MARK_BOT, ty);
        r = lerp(r, mc[0], cov);
        g = lerp(g, mc[1], cov);
        b = lerp(b, mc[2], cov);
        a = Math.max(a, Math.round(cov * 255));
      }

      png.data[idx]     = Math.round(r);
      png.data[idx + 1] = Math.round(g);
      png.data[idx + 2] = Math.round(b);
      png.data[idx + 3] = a;
    }
  }
  return png;
}

function save(png, file) {
  return new Promise((resolve, reject) => {
    png.pack()
      .pipe(fs.createWriteStream(file))
      .on('finish', resolve)
      .on('error', reject);
  });
}

(async () => {
  const dir = path.join(__dirname, '..', 'assets');
  fs.mkdirSync(dir, { recursive: true });

  await save(render({ withBackground: true }),  path.join(dir, 'icon.png'));
  // foreground do Android: conteúdo menor (zona segura ~66%) e fundo transparente
  await save(render({ withBackground: false, contentScale: 0.66 }), path.join(dir, 'adaptive-icon.png'));
  // splash: transparente e mais compacto (evita corte em telas de proporções diferentes)
  await save(render({ withBackground: false, contentScale: 0.5 }), path.join(dir, 'splash-icon.png'));

  console.log('Ícones gerados em assets/: icon.png, adaptive-icon.png, splash-icon.png');
})();
