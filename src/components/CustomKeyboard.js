import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Dimensions, Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Variantes acentuadas por tecla (português brasileiro)
const ACCENTS = {
  a: ['á', 'à', 'â', 'ã'],
  e: ['é', 'ê'],
  i: ['í'],
  o: ['ó', 'ô', 'õ'],
  u: ['ú', 'ü'],
  c: ['ç'],
};

// Dígitos acessíveis com toque longo na fileira superior
// (igual a um teclado físico: o número fica "em cima" da letra)
const DIGITS = {
  q: '1', w: '2', e: '3', r: '4', t: '5',
  y: '6', u: '7', i: '8', o: '9', p: '0',
};

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '⌫'],
];

const KEY_MARGIN   = 4;
const ROW_PADDING  = 12;
const KEYS_IN_ROW  = 10;
const KEY_WIDTH    = Math.floor((SCREEN_WIDTH - ROW_PADDING * 2 - KEY_MARGIN * 2 * KEYS_IN_ROW) / KEYS_IN_ROW);
const KEY_HEIGHT   = Math.max(42, Math.min(50, KEY_WIDTH * 1.3));

export default function CustomKeyboard({
  onKey,
  onBackspace,
  onSubmit,
  disabled     = false,
  soundEnabled = true,
  usedCorrect  = [],
  usedWrong    = [],
  lang         = 'pt',   // 'pt' | 'en'  — esconde acentos em inglês
  showSpaceBar = false,  // true no modo trivia (respostas podem ter espaços)
  showSymbols  = false,  // true no modo trivia (libera hífen e dígitos)
  bottomInset  = 0,      // safe area inferior do dispositivo
  hideConfirm  = false,  // true na Forca (não há botão confirmar)
}) {
  const showAccents = lang !== 'en';
  // ─── estado do popup de acentos / dígitos ──────────────────────
  const [accentKey, setAccentKey] = useState(null);  // 'a' | 'e' | etc.
  const popupAnim = useRef(new Animated.Value(0)).current;

  // Opções do toque longo: acentos (se PT) + dígito (se showSymbols)
  const getPopupOptions = (key) => {
    const opts = [];
    if (showAccents && ACCENTS[key]) opts.push(...ACCENTS[key]);
    if (showSymbols && DIGITS[key])  opts.push(DIGITS[key]);
    return opts;
  };

  const showPopup = (key) => {
    if (getPopupOptions(key).length === 0) return;
    if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAccentKey(key);
    Animated.spring(popupAnim, {
      toValue: 1, useNativeDriver: true,
      tension: 180, friction: 10,
    }).start();
  };

  const hidePopup = () => {
    Animated.timing(popupAnim, {
      toValue: 0, duration: 120, useNativeDriver: true,
    }).start(() => setAccentKey(null));
  };

  const selectAccent = (variant) => {
    if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onKey(variant);
    hidePopup();
  };

  // ─── toque normal nas teclas ───────────────────────────────────
  const handlePress = (key) => {
    if (disabled) return;
    // Se popup aberto e o user toca uma tecla qualquer, fecha primeiro
    if (accentKey) { hidePopup(); return; }
    if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (key === '⌫') onBackspace();
    else onKey(key);
  };

  // ─── cor da tecla baseada em histórico (estilo Wordle) ─────────
  const getKeyStyle = (key) => {
    if (usedCorrect.includes(key)) return [styles.key, styles.keyCorrect];
    if (usedWrong.includes(key))   return [styles.key, styles.keyWrong];
    return [styles.key];
  };
  const getKeyTextStyle = (key) => {
    if (usedCorrect.includes(key)) return [styles.keyText, { color: '#111' }];
    if (usedWrong.includes(key))   return [styles.keyText, { color: colors.muted }];
    return [styles.keyText];
  };

  // ─── animações do popup ────────────────────────────────────────
  const popupOpacity     = popupAnim;
  const popupTranslateY  = popupAnim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });
  const popupScale       = popupAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });

  return (
    <View style={[styles.container, bottomInset > 0 && { paddingBottom: 8 + bottomInset }]}>

      {/* ── POPUP DE ACENTOS / DÍGITOS ───────────────────────── */}
      {accentKey ? (
        <Animated.View style={[
          styles.accentPopup,
          {
            opacity: popupOpacity,
            transform: [{ translateY: popupTranslateY }, { scale: popupScale }],
          },
        ]}>
          {/* Indicador: qual tecla foi pressionada */}
          <Text style={styles.accentBase}>{accentKey.toUpperCase()} →</Text>

          {/* Variantes (acentos e/ou dígito) */}
          {getPopupOptions(accentKey).map(variant => (
            <TouchableOpacity
              key={variant}
              style={styles.accentBtn}
              onPress={() => selectAccent(variant)}
              activeOpacity={0.7}
            >
              <Text style={styles.accentText}>{variant.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}

          {/* Botão fechar */}
          <TouchableOpacity style={styles.accentClose} onPress={hidePopup} activeOpacity={0.7}>
            <Text style={styles.accentCloseText}>✕</Text>
          </TouchableOpacity>
        </Animated.View>
      ) : (
        /* ── INDICADOR: toque longo disponível ───────────────── */
        (showAccents || showSymbols) ? (
          <View style={styles.hintRow}>
            <Text style={styles.hintText}>
              {showSymbols
                ? 'Segure as teclas para acentuar ou inserir números'
                : `Segure  ${Object.keys(ACCENTS).map(k => k.toUpperCase()).join('  ')}  para acentuar`}
            </Text>
          </View>
        ) : (
          <View style={styles.hintRow} />
        )
      )}

      {/* ── LINHAS DO TECLADO ───────────────────────────────── */}
      {ROWS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((key) => (
            <TouchableOpacity
              key={key}
              style={[
                key === '⌫' ? styles.keyWide : getKeyStyle(key),
                disabled && styles.keyDisabled,
              ]}
              onPress={() => handlePress(key)}
              onLongPress={() => !disabled && showPopup(key)}
              delayLongPress={350}
              activeOpacity={0.65}
              disabled={disabled}
            >
              <Text style={key === '⌫' ? styles.backspaceText : getKeyTextStyle(key)}>
                {key === '⌫' ? '⌫' : key.toUpperCase()}
              </Text>
              {/* Ponto indicador de acento/dígito disponível */}
              {!disabled && getPopupOptions(key).length > 0 && (
                <View style={styles.accentDot} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* ── HÍFEN + BARRA DE ESPAÇO (trivia) ─────────────────── */}
      {(showSpaceBar || showSymbols) && (
        <View style={styles.bottomRow}>
          {showSymbols && (
            <TouchableOpacity
              style={[styles.symbolKey, disabled && styles.keyDisabled]}
              onPress={() => { if (!disabled) { if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onKey('-'); } }}
              activeOpacity={0.65}
              disabled={disabled}
            >
              <Text style={styles.symbolKeyText}>-</Text>
            </TouchableOpacity>
          )}
          {showSpaceBar && (
            <TouchableOpacity
              style={[styles.spaceBar, disabled && styles.keyDisabled]}
              onPress={() => { if (!disabled) { if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onKey(' '); } }}
              activeOpacity={0.65}
              disabled={disabled}
            >
              <Text style={styles.spaceBarText}>ESPAÇO</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* ── BOTÃO CONFIRMAR ─────────────────────────────────── */}
      {!hideConfirm && <TouchableOpacity
        style={[styles.confirmBtn, disabled && styles.keyDisabled]}
        onPress={() => {
          if (disabled) return;
          if (accentKey) { hidePopup(); return; }
          if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onSubmit();
        }}
        activeOpacity={0.8}
        disabled={disabled}
      >
        <Text style={styles.confirmText}>✓  CONFIRMAR</Text>
      </TouchableOpacity>}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bg2,
    paddingTop: 6,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 5,
  },

  // ── hint row ──────────────────────────────────────────────────
  hintRow: {
    alignItems: 'center',
    paddingVertical: 3,
  },
  hintText: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 0.5,
    opacity: 0.7,
  },

  // ── popup de acentos ──────────────────────────────────────────
  accentPopup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
    backgroundColor: colors.bg3,
    marginHorizontal: ROW_PADDING,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.yellow,
    // Sombra
    shadowColor: colors.yellow,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  accentBase: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    marginRight: 4,
  },
  accentBtn: {
    width: Math.max(44, KEY_WIDTH * 1.1),
    height: KEY_HEIGHT + 4,
    backgroundColor: colors.yellow,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.yellow,
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  accentText: {
    color: '#111',
    fontSize: KEY_WIDTH > 30 ? 18 : 15,
    fontWeight: '900',
  },
  accentClose: {
    width: 32,
    height: KEY_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  accentCloseText: {
    color: colors.red,
    fontSize: 16,
    fontWeight: '900',
  },

  // ── teclas ────────────────────────────────────────────────────
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: KEY_MARGIN * 2,
  },
  key: {
    width: KEY_WIDTH,
    height: KEY_HEIGHT,
    backgroundColor: colors.bg3,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 2,
    elevation: 3,
  },
  keyWide: {
    width: KEY_WIDTH * 1.5,
    height: KEY_HEIGHT,
    backgroundColor: colors.red + '33',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.red + '66',
    elevation: 3,
  },
  keyCorrect: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  keyWrong: {
    backgroundColor: colors.bg,
    borderColor: colors.border,
  },
  keyDisabled: {
    opacity: 0.35,
  },
  keyText: {
    color: colors.text,
    fontSize: KEY_WIDTH > 30 ? 16 : 13,
    fontWeight: '800',
  },
  backspaceText: {
    color: colors.red,
    fontSize: KEY_WIDTH > 30 ? 18 : 15,
    fontWeight: '900',
  },

  // Ponto indicador de acento disponível (pequeno círculo no canto da tecla)
  accentDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.yellow,
    opacity: 0.7,
  },

  // ── hífen + barra de espaço ───────────────────────────────────
  bottomRow: {
    flexDirection: 'row',
    marginHorizontal: ROW_PADDING,
    gap: KEY_MARGIN * 2,
    alignItems: 'stretch',
  },
  symbolKey: {
    width: KEY_WIDTH * 1.6,
    backgroundColor: colors.bg3,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
  },
  symbolKeyText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  spaceBar: {
    flex: 1,
    backgroundColor: colors.bg3,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
  },
  spaceBarText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },

  // ── confirmar ─────────────────────────────────────────────────
  confirmBtn: {
    marginHorizontal: ROW_PADDING,
    marginTop: 2,
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.green,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  confirmText: {
    color: '#111',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 1,
  },
});
