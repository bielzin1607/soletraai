import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';
import { RARITY_COLOR, RARITY_LABEL } from '../data/achievements';
import { colors } from '../constants/theme';

const { width: W } = Dimensions.get('window');
const SHOW_MS  = 2800;   // tempo visível
const SLIDE_MS = 380;    // duração da saída

/**
 * Recebe uma fila (array) de achievements.
 * Mostra um de cada vez; quando um fecha, passa para o próximo.
 * Props:
 *   queue        – Achievement[] (novos chegam pelo pai)
 *   onConsumed   – chamado com o id que acabou de ser exibido
 *   topInset     – paddingTop extra (safe area)
 */
export default function AchievementToast({ queue = [], onConsumed, topInset = 0 }) {
  const [current, setCurrent] = useState(null);
  const busy        = useRef(false);
  const hideTimerRef = useRef(null);

  // Animated values
  const slideY  = useRef(new Animated.Value(-160)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale   = useRef(new Animated.Value(0.82)).current;
  const glow    = useRef(new Animated.Value(0)).current;  // pulsing border glow

  // Cleanup on unmount only
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  // Consume next item from queue when free
  useEffect(() => {
    if (busy.current || queue.length === 0) return;
    busy.current = true;
    const next = queue[0];
    setCurrent(next);
    onConsumed?.(next.id);  // tell parent we started consuming this one

    // ── Slide in ──
    Animated.parallel([
      Animated.spring(slideY,  { toValue: 0,   tension: 110, friction: 8, useNativeDriver: true }),
      Animated.spring(opacity, { toValue: 1,   tension: 110, friction: 8, useNativeDriver: true }),
      Animated.spring(scale,   { toValue: 1,   tension: 110, friction: 8, useNativeDriver: true }),
    ]).start();

    // Glow pulse loop while visible
    const glowAnim = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 700, useNativeDriver: false }),
      Animated.timing(glow, { toValue: 0, duration: 700, useNativeDriver: false }),
    ]));
    glowAnim.start();

    // ── Auto hide ──
    // Armazenado em ref para não ser cancelado pelo cleanup quando queue muda
    hideTimerRef.current = setTimeout(() => {
      hideTimerRef.current = null;
      glowAnim.stop();
      Animated.parallel([
        Animated.timing(slideY,  { toValue: -160, duration: SLIDE_MS, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0,    duration: SLIDE_MS - 60, useNativeDriver: true }),
        Animated.timing(scale,   { toValue: 0.88, duration: SLIDE_MS, useNativeDriver: true }),
      ]).start(() => {
        // Reset for next
        slideY.setValue(-160);
        opacity.setValue(0);
        scale.setValue(0.82);
        glow.setValue(0);
        setCurrent(null);
        busy.current = false;
      });
    }, SHOW_MS);
  }, [queue]);

  if (!current) return null;

  const rarityColor = RARITY_COLOR[current.rarity] ?? colors.muted;
  const borderColor = glow.interpolate({ inputRange: [0, 1], outputRange: [rarityColor + 'aa', rarityColor] });
  const shadowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.70] });

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          top: topInset + 12,
          transform: [{ translateY: slideY }, { scale }],
          opacity,
        },
      ]}
      pointerEvents="none"
    >
      <Animated.View
        style={[
          styles.inner,
          {
            borderColor,
            shadowColor: rarityColor,
            shadowOpacity,
          },
        ]}
      >
        {/* Rarity badge */}
        <View style={[styles.rarityBadge, { backgroundColor: rarityColor + '22', borderColor: rarityColor }]}>
          <Text style={[styles.rarityText, { color: rarityColor }]}>
            {RARITY_LABEL[current.rarity]?.toUpperCase()}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.icon}>{current.icon}</Text>
          <View style={styles.textWrap}>
            <Text style={styles.header}>🏆 Conquista Desbloqueada!</Text>
            <Text style={[styles.title, { color: rarityColor }]}>{current.title}</Text>
            <Text style={styles.desc} numberOfLines={2}>{current.desc}</Text>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 999,
  },
  inner: {
    backgroundColor: colors.bg2,
    borderRadius: 18,
    borderWidth: 2,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 20,
    gap: 8,
  },
  rarityBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  rarityText: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { fontSize: 38 },
  textWrap: { flex: 1, gap: 2 },
  header: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  title:  { fontSize: 16, fontWeight: '900' },
  desc:   { color: colors.muted, fontSize: 12, lineHeight: 17 },
});
