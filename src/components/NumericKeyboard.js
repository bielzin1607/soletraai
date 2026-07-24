import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '../constants/theme';

const { width: W } = Dimensions.get('window');
const PAD   = 16;
const GAP   = 8;
const KEY_W = Math.floor((W - PAD * 2 - GAP * 2) / 3);
const KEY_H = Math.min(60, KEY_W * 0.7);

// Layout de calculadora: 7 8 9 / 4 5 6 / 1 2 3 / − 0 ⌫
const ROWS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['−', '0', '⌫'],
];

export default function NumericKeyboard({
  onKey,
  onBackspace,
  onSubmit,
  disabled     = false,
  soundEnabled = true,
  bottomInset  = 0,
}) {
  const handlePress = (key) => {
    if (disabled) return;
    if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (key === '⌫') onBackspace();
    else onKey(key === '−' ? '-' : key);   // envia '-' (ASCII) ao pressionar '−' (unicode)
  };

  return (
    <View style={[styles.container, bottomInset > 0 && { paddingBottom: 10 + bottomInset }]}>
      {ROWS.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map(key => (
            <TouchableOpacity
              key={key}
              style={[
                styles.key,
                key === '⌫' && styles.keyBack,
                key === '−' && styles.keyMinus,
                disabled   && styles.keyDisabled,
              ]}
              onPress={() => handlePress(key)}
              activeOpacity={0.65}
              disabled={disabled}
            >
              <Text style={[
                styles.keyText,
                key === '⌫' && { color: colors.red, fontSize: 20 },
                key === '−' && { color: colors.orange },
              ]}>
                {key}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* Botão confirmar */}
      <TouchableOpacity
        style={[styles.confirmBtn, disabled && styles.keyDisabled]}
        onPress={() => {
          if (disabled) return;
          if (soundEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onSubmit();
        }}
        activeOpacity={0.8}
        disabled={disabled}
      >
        <Text style={styles.confirmText}>✓  CONFIRMAR</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bg2,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: PAD,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: GAP,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: GAP,
  },
  key: {
    width: KEY_W,
    height: KEY_H,
    backgroundColor: colors.bg3,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 3,
  },
  keyBack: {
    backgroundColor: colors.red + '22',
    borderColor: colors.red + '55',
  },
  keyMinus: {
    backgroundColor: colors.orange + '18',
    borderColor: colors.orange + '44',
  },
  keyDisabled: { opacity: 0.35 },
  keyText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  confirmBtn: {
    marginTop: 2,
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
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
