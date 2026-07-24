import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { RARITY_COLOR, RARITY_LABEL } from '../data/achievements';
import { getAllAchievements, getStats } from '../utils/achievements';

export default function AchievementsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [list,  setList]  = useState([]);
  const [stats, setStats] = useState(null);
  const fadeAnims = useRef([]).current;

  useEffect(() => {
    (async () => {
      const [all, st] = await Promise.all([getAllAchievements(), getStats()]);
      setList(all);
      setStats(st);

      // Prepare fade anims
      all.forEach((_, i) => {
        if (!fadeAnims[i]) fadeAnims[i] = new Animated.Value(0);
      });

      // Staggered entrance
      Animated.stagger(35,
        all.map((_, i) =>
          Animated.spring(fadeAnims[i], {
            toValue: 1,
            tension: 80,
            friction: 9,
            useNativeDriver: true,
          })
        )
      ).start();
    })();
  }, []);

  const unlocked = list.filter(a => a.unlocked).length;

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🏆 Conquistas</Text>
        <View style={{ width: 72 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Progress bar */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Desbloqueadas</Text>
            <Text style={styles.progressCount}>
              <Text style={{ color: colors.yellow, fontWeight: '900' }}>{unlocked}</Text>
              <Text style={{ color: colors.muted }}> / {list.length}</Text>
            </Text>
          </View>
          <View style={styles.progressBarBg}>
            <Animated.View
              style={[
                styles.progressBarFill,
                { width: list.length > 0 ? `${(unlocked / list.length) * 100}%` : '0%' },
              ]}
            />
          </View>
        </View>

        {/* Stats snapshot */}
        {stats && (
          <View style={styles.statsRow}>
            {[
              { label: 'Partidas',  value: stats.totalGames   ?? 0 },
              { label: 'Acertos',   value: stats.totalCorrect ?? 0 },
              { label: 'Max Combo', value: stats.maxComboEver ?? 0 },
              { label: 'Max Pts',   value: stats.maxScoreEver ?? 0 },
            ].map(({ label, value }) => (
              <View key={label} style={styles.statBox}>
                <Text style={styles.statVal}>{value}</Text>
                <Text style={styles.statLbl}>{label}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Achievement grid */}
        <View style={styles.grid}>
          {list.map((a, i) => {
            const anim = fadeAnims[i] ?? new Animated.Value(1);
            const rarityColor = RARITY_COLOR[a.rarity] ?? colors.muted;

            return (
              <Animated.View
                key={a.id}
                style={[
                  styles.card,
                  a.unlocked
                    ? [styles.cardUnlocked, { borderColor: rarityColor + '88', shadowColor: rarityColor }]
                    : styles.cardLocked,
                  {
                    opacity: anim,
                    transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
                  },
                ]}
              >
                {/* Icon */}
                <Text style={[styles.cardIcon, a.unlocked ? {} : styles.iconLocked]}>
                  {a.unlocked ? a.icon : '🔒'}
                </Text>

                {/* Rarity dot */}
                <View style={[styles.rarityDot, { backgroundColor: a.unlocked ? rarityColor : colors.bg3 }]} />

                {/* Text */}
                <Text style={[styles.cardTitle, a.unlocked ? { color: colors.text } : styles.textLocked]}>
                  {a.title}
                </Text>
                <Text style={[styles.cardDesc, a.unlocked ? {} : styles.textLocked]} numberOfLines={3}>
                  {a.desc}
                </Text>

                {/* Rarity badge */}
                {a.unlocked && (
                  <View style={[styles.badge, { borderColor: rarityColor, backgroundColor: rarityColor + '18' }]}>
                    <Text style={[styles.badgeText, { color: rarityColor }]}>
                      {RARITY_LABEL[a.rarity]?.toUpperCase()}
                    </Text>
                  </View>
                )}

                {/* Date unlocked */}
                {a.unlocked && a.unlockedAt && (
                  <Text style={styles.dateText}>{formatDate(a.unlockedAt)}</Text>
                )}
              </Animated.View>
            );
          })}
        </View>

      </ScrollView>
    </View>
  );
}

const CARD_W = '47.5%';

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10,
  },
  backBtn: {
    backgroundColor: colors.bg2, borderRadius: 10,
    paddingVertical: 8, paddingHorizontal: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  backBtnText:  { color: colors.muted, fontWeight: '600', fontSize: 14 },
  headerTitle:  { color: colors.yellow, fontWeight: '900', fontSize: 17 },

  scroll: { padding: 16, paddingBottom: 48 },

  // Progress
  progressCard: {
    backgroundColor: colors.bg2, borderRadius: 14,
    borderWidth: 1, borderColor: colors.border,
    padding: 16, marginBottom: 12, gap: 10,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel:  { color: colors.muted, fontWeight: '700', fontSize: 13 },
  progressCount:  { fontSize: 15 },
  progressBarBg:  { height: 8, backgroundColor: colors.bg3, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: colors.yellow, borderRadius: 4 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statBox: {
    flex: 1, backgroundColor: colors.bg2, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border,
    padding: 10, alignItems: 'center', gap: 2,
  },
  statVal: { color: colors.yellow, fontWeight: '900', fontSize: 18 },
  statLbl: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },

  // Grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },

  card: {
    width: CARD_W, borderRadius: 16,
    borderWidth: 1.5, padding: 14,
    alignItems: 'center', gap: 5,
  },
  cardUnlocked: {
    backgroundColor: colors.bg2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  cardLocked: {
    backgroundColor: colors.bg2 + 'cc',
    borderColor: colors.border,
  },

  cardIcon:   { fontSize: 34, marginBottom: 2 },
  iconLocked: { opacity: 0.35 },

  rarityDot: {
    width: 7, height: 7, borderRadius: 3.5, marginBottom: 2,
  },

  cardTitle: { fontWeight: '800', fontSize: 13, textAlign: 'center' },
  cardDesc:  { color: colors.muted, fontSize: 11, textAlign: 'center', lineHeight: 16 },
  textLocked: { opacity: 0.4 },

  badge: {
    borderWidth: 1, borderRadius: 6,
    paddingHorizontal: 7, paddingVertical: 2, marginTop: 2,
  },
  badgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },

  dateText: { color: colors.muted, fontSize: 9, marginTop: 1 },
});
