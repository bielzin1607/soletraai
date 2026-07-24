import * as Speech from 'expo-speech';

// ─── Configuração de voz masculina ────────────────────────────────────────────
//
// pitch < 1.0  →  voz mais grave/masculina
// rate  ~0.82  →  cadência natural, nem rápido nem muito lento
//
const MALE_PITCH  = 0.82;
const WORD_RATE   = 0.80;   // ligeiramente mais devagar para clareza na soletração
const PHRASE_RATE = 0.90;   // bordões em ritmo de fala normal

// Cache de identificador de voz masculina por idioma { pt: id|null, en: id|null }
const _voiceCache = {};

// Palavras-chave em identificadores/nomes do Google TTS e Apple TTS que indicam
// voz masculina.  Os hints femininos são usados para descartar falsos positivos.
const MALE_HINTS   = ['ptd', 'ptm', 'ptn', 'sfg', 'iob', 'tpd', 'male', 'masc', 'man', 'deep', 'guy'];
const FEMALE_HINTS = ['ptf', 'sfh', 'tpf', 'female', 'fem', 'woman', 'girl'];

/**
 * Tenta encontrar a melhor voz masculina instalada no dispositivo.
 * Resultado é cacheado — só executa uma vez por idioma.
 * Retorna o identifier da voz, ou null se não encontrar nenhuma.
 */
async function getMaleVoice(lang) {
  if (lang in _voiceCache) return _voiceCache[lang];

  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const prefixes = lang === 'en' ? ['en-us', 'en-gb', 'en'] : ['pt-br', 'pt'];

    // Filtra pelo idioma
    const langVoices = voices.filter(v =>
      prefixes.some(p => v.language.toLowerCase().startsWith(p))
    );

    if (langVoices.length === 0) {
      _voiceCache[lang] = null;
      return null;
    }

    // Pontua cada voz: prioriza masculina + qualidade "Enhanced/neural"
    // (vozes Enhanced soam bem menos robóticas que as Default).
    const enhanced = Speech.VoiceQuality?.Enhanced ?? 'Enhanced';
    const score = (v) => {
      const id = (v.identifier + ' ' + (v.name || '')).toLowerCase();
      let s = 0;
      if (FEMALE_HINTS.some(h => id.includes(h))) s -= 100; // evita vozes femininas
      if (MALE_HINTS.some(h => id.includes(h)))   s += 20;  // prefere masculinas
      if (v.quality === enhanced)                 s += 8;   // prefere alta qualidade
      // Vozes "network"/"neural" do Google também soam mais naturais
      if (/network|neural|wavenet|premium|enhanced/.test(id)) s += 6;
      return s;
    };

    const best = [...langVoices].sort((a, b) => score(b) - score(a))[0];
    _voiceCache[lang] = best?.identifier ?? null;
    console.log(`[speech] voz selecionada para "${lang}":`, _voiceCache[lang], `(q=${best?.quality})`);
  } catch (e) {
    console.warn('[speech] getAvailableVoicesAsync falhou:', e);
    _voiceCache[lang] = null;
  }

  return _voiceCache[lang];
}

// ─── speakWord ─────────────────────────────────────────────────────────────────
// Fala a palavra usando o TTS nativo com voz masculina.
// lang: 'pt' (padrão) | 'en'
export async function speakWord(word, options = {}) {
  const {
    rate  = WORD_RATE,
    pitch = MALE_PITCH,
    lang  = 'pt',
    onStart,
    onDone,
    onError,
  } = options;

  const primaryLang  = lang === 'en' ? 'en-US' : 'pt-BR';
  const fallbackLang = lang === 'en' ? 'en'    : 'pt';
  const voiceId      = await getMaleVoice(lang);

  await Speech.stop();

  Speech.speak(word, {
    language: primaryLang,
    ...(voiceId ? { voice: voiceId } : {}),
    rate,
    pitch,
    onStart,
    onDone,
    onStopped: onDone,
    onError: (err) => {
      console.warn('[speech] TTS erro, tentando fallback:', err);
      Speech.speak(word, {
        language: fallbackLang,
        rate,
        pitch,
        onDone,
        onError,
      });
    },
  });
}

// ─── speakPhrase ───────────────────────────────────────────────────────────────
// Fala um bordão/frase de sistema com a mesma voz masculina.
// Falha silenciosa: chama onDone mesmo em caso de erro para não travar o jogo.
export async function speakPhrase(text, options = {}) {
  const {
    rate   = PHRASE_RATE,
    pitch  = MALE_PITCH,
    volume = 1.0,
    lang   = 'pt',
    onDone,
    onError,
  } = options;

  const language = lang === 'en' ? 'en-US' : 'pt-BR';
  const voiceId  = await getMaleVoice(lang);

  await Speech.stop();

  Speech.speak(text, {
    language,
    ...(voiceId ? { voice: voiceId } : {}),
    rate,
    pitch,
    volume,
    onDone,
    onStopped: onDone,
    onError: (err) => {
      console.warn('[speech] TTS phrase erro:', err);
      if (onError) onError(err);
      else if (onDone) onDone();   // fallback: avança mesmo sem áudio
    },
  });
}

// ─── speakSuccess ────────────────────────────────────────────────────────────────
// Comemora um acerto com frase variada e ÊNFASE crescente conforme o combo:
// quanto maior a sequência, mais animada (tom/ritmo/volume) e mais empolgada a fala.
const CHEERS = {
  pt: {
    1: ['Acertou!', 'Boa!', 'Isso aí!', 'Correto!', 'Mandou bem!', 'Perfeito!'],
    2: ['Muito bem!', 'Duas seguidas!', 'Excelente!', 'Continue assim!'],
    3: ['Três seguidas!', 'Você está voando!', 'Que sequência!', 'Impressionante!'],
    hot: [
      'Imparável! {n} seguidas!',
      'Sensacional! {n} em sequência!',
      'Você está pegando fogo! {n} no combo!',
      'Inacreditável! {n} seguidas!',
    ],
  },
  en: {
    1: ['Correct!', 'Nice!', 'You got it!', 'Well done!', 'Perfect!'],
    2: ['Very good!', 'Two in a row!', 'Excellent!', 'Keep it up!'],
    3: ['Three in a row!', "You're flying!", 'What a streak!', 'Impressive!'],
    hot: [
      'Unstoppable! {n} in a row!',
      'Amazing! {n} streak!',
      "You're on fire! {n} combo!",
      'Incredible! {n} in a row!',
    ],
  },
};

const _pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export async function speakSuccess(combo = 1, options = {}) {
  const { lang = 'pt', onDone, onError } = options;
  const pool = CHEERS[lang] || CHEERS.pt;

  let phrase, level;
  if (combo >= 4)       { phrase = _pick(pool.hot).replace('{n}', combo); level = 2; }
  else if (combo === 3) { phrase = _pick(pool[3]); level = 2; }
  else if (combo === 2) { phrase = _pick(pool[2]); level = 1; }
  else                  { phrase = _pick(pool[1]); level = 0; }

  // Ênfase: sobe o tom e acelera levemente conforme a empolgação.
  // (parte de um tom mais alto que a narração normal para soar comemorativo)
  const pitch = Math.min(1.15, MALE_PITCH + 0.10 + level * 0.06); // 0.92 / 0.98 / 1.04
  const rate  = Math.min(1.15, PHRASE_RATE + 0.05 + level * 0.05); // 0.95 / 1.00 / 1.05

  return speakPhrase(phrase, { lang, pitch, rate, volume: 1.0, onDone, onError });
}

// ─── utilitários ───────────────────────────────────────────────────────────────
export async function stopSpeech() {
  try { await Speech.stop(); } catch (_) {}
}

export function isSpeaking() {
  return Speech.isSpeakingAsync();
}

/** Limpa o cache de vozes (útil se o usuário instalar novas vozes TTS) */
export function resetVoiceCache() {
  Object.keys(_voiceCache).forEach(k => delete _voiceCache[k]);
}
