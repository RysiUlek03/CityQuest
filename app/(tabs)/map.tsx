import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Coordinates } from '../../src/domain/entities/Quest';
import { distanceBetween } from '../../src/domain/utils/distanceCalculator';
import { isQuestRevealed } from '../../src/domain/utils/questVisibility';
import { discoverQuestUseCase } from '../../src/infrastructure/di/container';
import { QuestMap } from '../../src/presentation/components/QuestMap';
import { RadarPulse } from '../../src/presentation/components/RadarPulse';
import { Screen } from '../../src/presentation/components/Screen';
import { useLocationTracking } from '../../src/presentation/hooks/useLocationTracking';
import { colors } from '../../src/presentation/theme';
import { useGameStore } from '../../src/store/useGameStore';

export default function MapScreen() {
  const quests = useGameStore((state) => state.quests);
  const nearbyQuests = useGameStore((state) => state.nearbyQuests);
  const discoverQuest = useGameStore((state) => state.discoverQuestOptimistically);
  const pending = useGameStore((state) => state.pendingDiscoveries);
  const error = useGameStore((state) => state.error);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { position, locating, error: locationError, startTracking } = useLocationTracking();
  const selectedQuest = quests.find((quest) => quest.id === selectedId);

  const nearest = useMemo(() => {
    if (!position) return null;
    return quests
      .filter((quest) => !quest.discovered)
      .map((quest) => ({ quest, distance: distanceBetween(position, quest.coordinates) }))
      .sort((a, b) => a.distance - b.distance)[0] ?? null;
  }, [position, quests]);

  const revealSelected = async () => {
    if (!selectedQuest || !position) return;
    await discoverQuest(selectedQuest.id, position, discoverQuestUseCase);
  };

  const selectedDistance =
    selectedQuest && position
      ? distanceBetween(position, selectedQuest.coordinates)
      : null;
  const selectedIsNear =
    selectedDistance !== null && isQuestRevealed(selectedDistance);
  const selectedRevealed = selectedQuest?.discovered || selectedIsNear;

  return (
    <Screen>
      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>GDAŃSK · TWOJA MAPA</Text>
          <Text style={styles.heading}>Odkrywaj teren</Text>
        </View>
        <Pressable style={styles.locateButton} onPress={() => void startTracking()} disabled={locating}>
          {locating ? <ActivityIndicator color={colors.forest} /> : <Text style={styles.locateGlyph}>⌖</Text>}
        </Pressable>
      </View>
      <Text style={styles.subheading}>Nieodkryte historie są ukryte we mgle.</Text>

      <View style={styles.mapContainer}>
        <QuestMap
          quests={nearbyQuests ?? quests}
          position={position}
          onSelectQuest={setSelectedId}
        />
      </View>

      {locationError || error ? (
        <Text style={styles.errorText}>{locationError || error}</Text>
      ) : null}

      {selectedQuest ? (
        <View style={styles.questPanel}>
          <View style={styles.panelTop}>
            <Text style={styles.panelTag}>
              {selectedRevealed ? selectedQuest.category.toUpperCase() : 'NIEODKRYTY PUNKT'}
            </Text>
            <Pressable onPress={() => setSelectedId(null)} accessibilityLabel="Zamknij szczegóły">
              <Text style={styles.close}>×</Text>
            </Pressable>
          </View>
          <Text style={styles.panelTitle}>
            {selectedRevealed ? selectedQuest.title : 'Tajemniczy punkt'}
          </Text>
          <Text style={styles.panelBody}>
            {selectedRevealed
              ? selectedQuest.description
              : selectedDistance === null
                ? 'Ustal swoją pozycję, aby sprawdzić, co kryje się w pobliżu.'
                : `Podejdź bliżej. Odkrycie czeka ${Math.round(selectedDistance)} m stąd.`}
          </Text>
          {selectedRevealed && !selectedQuest.discovered && selectedIsNear ? (
            <Pressable
              onPress={revealSelected}
              disabled={Boolean(pending[selectedQuest.id])}
              style={styles.discoverButton}
            >
              <Text style={styles.discoverButtonText}>
                {pending[selectedQuest.id] ? 'Zapisywanie…' : `Odkryj · +${selectedQuest.xp} XP`}
              </Text>
            </Pressable>
          ) : selectedQuest.discovered ? (
            <Text style={styles.discoveredLabel}>✓ Odkryte · +{selectedQuest.xp} XP</Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.nearbyCard}>
          <RadarPulse />
          <View style={styles.nearbyCopy}>
            <Text style={styles.nearbyTitle}>
              {nearest ? 'Najbliższy punkt' : 'Włącz lokalizację'}
            </Text>
            <Text style={styles.nearbyBody}>
              {nearest
                ? `${Math.round(nearest.distance)} m · podejdź, aby odkryć`
                : 'Zobacz, które historie czekają obok Ciebie.'}
            </Text>
          </View>
          {!position ? (
            <Pressable onPress={() => void startTracking()} disabled={locating} style={styles.smallButton}>
              <Text style={styles.smallButtonText}>{locating ? '…' : 'Start'}</Text>
            </Pressable>
          ) : null}
        </View>
      )}

      <Text style={styles.mapFootnote}>Mapa korzysta z OpenStreetMap · Połączenie internetowe wymagane</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headingCopy: { flex: 1 },
  eyebrow: { color: colors.forest, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  heading: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 4 },
  subheading: { color: colors.muted, fontSize: 13, marginTop: 7, marginBottom: 16 },
  locateButton: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  locateGlyph: { color: colors.forest, fontSize: 26, fontWeight: '600' },
  mapContainer: { height: 390, marginHorizontal: -20 },
  questPanel: { marginTop: 14, padding: 17, backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: colors.line },
  panelTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  panelTag: { color: colors.forest, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  close: { color: colors.muted, fontSize: 26, lineHeight: 28 },
  panelTitle: { color: colors.ink, fontSize: 19, fontWeight: '800', marginTop: 7 },
  panelBody: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 5 },
  discoverButton: { borderRadius: 13, backgroundColor: colors.forest, alignItems: 'center', paddingVertical: 13, marginTop: 14 },
  discoverButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  discoveredLabel: { color: colors.forest, fontSize: 12, fontWeight: '800', marginTop: 13 },
  nearbyCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 19, padding: 14, backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, marginTop: 14 },
  nearbyCopy: { flex: 1 },
  nearbyTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  nearbyBody: { color: colors.muted, fontSize: 11, marginTop: 4 },
  smallButton: { borderRadius: 11, backgroundColor: colors.mint, paddingHorizontal: 15, paddingVertical: 10 },
  smallButtonText: { color: colors.forest, fontWeight: '800', fontSize: 12 },
  errorText: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: 10 },
  mapFootnote: { color: colors.muted, fontSize: 10, textAlign: 'center', marginTop: 13 },
});
