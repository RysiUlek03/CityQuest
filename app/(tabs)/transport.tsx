import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Departure } from '../../src/domain/entities/Departure';
import { ServiceAlert } from '../../src/domain/entities/ServiceAlert';
import { getActiveServiceAlertsUseCase, getDeparturesUseCase } from '../../src/infrastructure/di/container';
import { Screen } from '../../src/presentation/components/Screen';
import { colors } from '../../src/presentation/theme';

export default function TransportScreen() {
  const [stopId, setStopId] = useState('2072');
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [alerts, setAlerts] = useState<ServiceAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [alertsError, setAlertsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getActiveServiceAlertsUseCase
      .execute()
      .then((results) => {
        if (active) setAlerts(results);
      })
      .catch((cause: unknown) => {
        if (active) {
          setAlertsError(
            cause instanceof Error ? cause.message : 'Nie udało się pobrać komunikatów ZTM.',
          );
        }
      })
      .finally(() => {
        if (active) setAlertsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const results = await getDeparturesUseCase.execute(Number(stopId));
      setDepartures(results);
    } catch (cause) {
      setDepartures([]);
      setError(cause instanceof Error ? cause.message : 'Nie udało się pobrać odjazdów.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.eyebrow}>GDAŃSKI TRANSPORT</Text>
      <Text style={styles.heading}>Zaplanuj drogę</Text>
      <Text style={styles.subheading}>Sprawdź odjazdy na żywo i komunikaty ZTM, by ruszyć do kolejnego punktu.</Text>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Komunikaty ZTM</Text>
        <Text style={styles.liveTag}>NA ŻYWO</Text>
      </View>
      {alertsLoading ? <ActivityIndicator color={colors.forest} style={styles.alertLoader} /> : null}
      {alertsError ? <Text style={styles.alertError}>{alertsError}</Text> : null}
      {!alertsLoading && !alertsError && alerts.length === 0 ? (
        <View style={styles.noAlerts}>
          <Text style={styles.noAlertsText}>Brak aktywnych komunikatów</Text>
        </View>
      ) : null}
      {alerts.map((alert, index) => (
        <View key={`${alert.title}-${index}`} style={styles.alertCard}>
          <View style={styles.alertTop}>
            <Text style={styles.alertMarker}>!</Text>
            <View style={styles.linePills}>
              {alert.lines.slice(0, 5).map((line) => (
                <Text key={line} style={styles.linePill}>{line}</Text>
              ))}
            </View>
          </View>
          <Text style={styles.alertTitle}>{alert.title}</Text>
          <Text numberOfLines={4} style={styles.alertSummary}>
            {alert.summary.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()}
          </Text>
        </View>
      ))}

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Najbliższe odjazdy</Text>
        <Text style={styles.liveTag}>LIVE</Text>
      </View>
      <View style={styles.searchCard}>
        <Text style={styles.inputLabel}>NUMER PRZYSTANKU</Text>
        <View style={styles.inputRow}>
          <TextInput
            accessibilityLabel="Numer przystanku"
            value={stopId}
            onChangeText={setStopId}
            keyboardType="number-pad"
            placeholder="np. 2072"
            placeholderTextColor="#9AA69F"
            style={styles.input}
          />
          <Pressable onPress={refresh} disabled={loading} style={styles.searchButton}>
            <Text style={styles.searchButtonText}>{loading ? '…' : 'Szukaj'}</Text>
          </Pressable>
        </View>
        <Text style={styles.helper}>Dane na żywo z API ZTM Gdańsk</Text>
      </View>

      {loading ? <ActivityIndicator color={colors.forest} style={styles.loader} /> : null}
      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Nie udało się pobrać danych</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={refresh} style={styles.retryButton}>
            <Text style={styles.retryText}>Spróbuj ponownie</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !error && hasSearched && departures.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Brak odjazdów</Text>
          <Text style={styles.emptyText}>Nie znaleziono najbliższych kursów dla tego przystanku.</Text>
        </View>
      ) : null}
      {departures.map((departure, index) => (
        <View key={`${departure.route}-${departure.plannedTime}-${index}`} style={styles.departureCard}>
          <View style={styles.routeBadge}><Text style={styles.routeText}>{departure.route}</Text></View>
          <View style={styles.departureCopy}>
            <Text style={styles.destination}>{departure.destination}</Text>
            <Text style={styles.departureMeta}>
              {departure.estimatedTime
                ? `Plan ${departure.plannedTime} · aktualizacja ${departure.estimatedTime}`
                : `Odjazd ${departure.plannedTime}`}
              {departure.platform ? ` · peron ${departure.platform}` : ''}
            </Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </View>
      ))}

      {!hasSearched ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>↗</Text>
          <Text style={styles.infoText}>Wpisz identyfikator przystanku, aby pobrać aktualne odjazdy.</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.forest, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  heading: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 5 },
  subheading: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 7, marginBottom: 17 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  liveTag: { color: colors.forest, fontSize: 8, fontWeight: '900', letterSpacing: 1, backgroundColor: colors.mint, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 10 },
  alertLoader: { marginVertical: 16 },
  alertError: { color: colors.danger, fontSize: 11, lineHeight: 16, marginBottom: 12 },
  noAlerts: { backgroundColor: colors.mint, borderRadius: 15, padding: 13, marginBottom: 18 },
  noAlertsText: { color: colors.forest, fontSize: 12, fontWeight: '700' },
  alertCard: { backgroundColor: '#FFF9EC', borderColor: '#EFE2C5', borderWidth: 1, borderRadius: 17, padding: 14, marginBottom: 9 },
  alertTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9 },
  alertMarker: { color: '#846424', backgroundColor: '#F3E4BD', overflow: 'hidden', textAlign: 'center', textAlignVertical: 'center', width: 22, height: 22, borderRadius: 11, fontWeight: '900' },
  linePills: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  linePill: { color: '#846424', backgroundColor: '#F3E4BD', borderRadius: 8, overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 4, fontSize: 9, fontWeight: '900' },
  alertTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  alertSummary: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 5 },
  searchCard: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 19, padding: 16, marginBottom: 15 },
  inputLabel: { color: colors.muted, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  inputRow: { flexDirection: 'row', gap: 10, marginTop: 9 },
  input: { flex: 1, borderRadius: 12, backgroundColor: colors.canvas, paddingHorizontal: 13, paddingVertical: 11, color: colors.ink, fontSize: 15, fontWeight: '700' },
  searchButton: { backgroundColor: colors.forest, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 18 },
  searchButtonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  helper: { color: colors.muted, fontSize: 10, marginTop: 8 },
  loader: { marginTop: 24 },
  errorCard: { backgroundColor: '#FFF3F1', borderColor: '#E8B7B1', borderWidth: 1, borderRadius: 17, padding: 15 },
  errorTitle: { color: colors.danger, fontSize: 14, fontWeight: '800' },
  errorText: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: 5 },
  retryButton: { alignSelf: 'flex-start', marginTop: 12, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#FFFFFF' },
  retryText: { color: colors.danger, fontSize: 11, fontWeight: '800' },
  emptyCard: { padding: 18, borderRadius: 17, backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1 },
  emptyTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  emptyText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  departureCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 17, padding: 14, marginBottom: 9 },
  routeBadge: { width: 43, height: 38, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  routeText: { color: colors.forest, fontWeight: '900', fontSize: 13 },
  departureCopy: { flex: 1 },
  destination: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  departureMeta: { color: colors.muted, fontSize: 10, marginTop: 4 },
  arrow: { color: colors.muted, fontSize: 22 },
  infoCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 17, backgroundColor: colors.mint },
  infoIcon: { color: colors.forest, fontSize: 22, fontWeight: '700' },
  infoText: { color: colors.forest, flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '600' },
});
