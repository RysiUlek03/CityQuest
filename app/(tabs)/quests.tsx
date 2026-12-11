import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { distanceBetween } from '../../src/domain/utils/distanceCalculator';
import { isQuestRevealed } from '../../src/domain/utils/questVisibility';
import { discoverQuestUseCase } from '../../src/infrastructure/di/container';
import { Screen } from '../../src/presentation/components/Screen';
import { useLocationTracking } from '../../src/presentation/hooks/useLocationTracking';
import { colors } from '../../src/presentation/theme';
import { useGameStore } from '../../src/store/useGameStore';

export default function QuestsScreen() {
  const quests = useGameStore((state) => state.quests);
  const discover = useGameStore((state) => state.discoverQuestOptimistically);
  const pending = useGameStore((state) => state.pendingDiscoveries);
  const error = useGameStore((state) => state.error);
  const loading = useGameStore((state) => state.loading);
  const { position, locating, error: locationError, startTracking } = useLocationTracking();

  return (
    <Screen>
      <Text style={styles.eyebrow}>KATALOG ODKRYĆ</Text>
      <Text style={styles.heading}>Questy Gdańska</Text>
      <Text style={styles.subheading}>Zbliż się do punktu, aby rozwiać mgłę i poznać jego historię.</Text>

      {!position ? (
        <Pressable onPress={() => void startTracking()} disabled={locating} style={styles.locationCard}>
          {locating ? <ActivityIndicator color={colors.forest} /> : <Text style={styles.locationIcon}>⌖</Text>}
          <View style={styles.locationCopy}>
            <Text style={styles.locationTitle}>Sprawdź questy w pobliżu</Text>
            <Text style={styles.locationBody}>Wymagany dostęp do lokalizacji</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ) : (
        <View style={styles.positionPill}>
          <View style={styles.positionDot} />
          <Text style={styles.positionText}>Lokalizacja aktywna · promień odkrycia 25 m</Text>
        </View>
      )}

      {locationError || error ? <Text style={styles.errorText}>{locationError || error}</Text> : null}
      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.forest} />
      ) : (
        quests.map((quest, index) => {
          const distance = position ? distanceBetween(position, quest.coordinates) : null;
          const revealed = quest.discovered || (distance !== null && isQuestRevealed(distance));
          return (
            <View key={quest.id} style={styles.questCard}>
              <View style={styles.questTop}>
                <View style={[styles.numberBadge, quest.discovered && styles.numberBadgeDone]}>
                  <Text style={[styles.numberText, quest.discovered && styles.numberTextDone]}>
                    {quest.discovered ? '✓' : String(index + 1).padStart(2, '0')}
                  </Text>
                </View>
                <View style={styles.xpPill}>
                  <Text style={styles.xpText}>{quest.discovered ? 'ZALICZONO' : `+${quest.xp} XP`}</Text>
                </View>
              </View>
              <Text style={styles.questTitle}>{revealed ? quest.title : 'Tajemniczy punkt'}</Text>
              <Text style={styles.questDescription}>
                {revealed
                  ? quest.description
                  : distance === null
                    ? 'Włącz lokalizację, aby sprawdzić odległość.'
                    : `Szczegóły ukryte · ${Math.round(distance)} m od Ciebie`}
              </Text>
              {revealed && !quest.discovered ? (
                <Pressable
                  onPress={() => position && void discover(quest.id, position, discoverQuestUseCase)}
                  disabled={!position || Boolean(pending[quest.id])}
                  style={styles.discoverButton}
                >
                  <Text style={styles.discoverButtonText}>
                    {pending[quest.id] ? 'Zapisywanie…' : 'Odkryj quest'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.forest, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  heading: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 5 },
  subheading: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 7, marginBottom: 17 },
  locationCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 17, padding: 14, backgroundColor: colors.mint, marginBottom: 14 },
  locationIcon: { color: colors.forest, fontSize: 26 },
  locationCopy: { flex: 1 },
  locationTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  locationBody: { color: colors.muted, fontSize: 11, marginTop: 4 },
  chevron: { color: colors.forest, fontSize: 25 },
  positionPill: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 8, backgroundColor: colors.mint, borderRadius: 20, marginBottom: 15 },
  positionDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.forest },
  positionText: { color: colors.forest, fontSize: 10, fontWeight: '700' },
  errorText: { color: colors.danger, fontSize: 12, marginBottom: 12 },
  loader: { marginTop: 36 },
  questCard: { padding: 17, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 20, marginBottom: 12 },
  questTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  numberBadge: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  numberBadgeDone: { backgroundColor: colors.forest },
  numberText: { color: colors.forest, fontSize: 11, fontWeight: '900' },
  numberTextDone: { color: '#FFFFFF', fontSize: 15 },
  xpPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F5F0E2' },
  xpText: { color: '#846424', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  questTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  questDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
  discoverButton: { marginTop: 14, borderRadius: 12, paddingVertical: 11, alignItems: 'center', backgroundColor: colors.forest },
  discoverButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});
