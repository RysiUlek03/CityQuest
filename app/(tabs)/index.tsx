import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../src/presentation/components/Screen';
import { colors } from '../../src/presentation/theme';
import { useGameStore } from '../../src/store/useGameStore';

export default function HomeScreen() {
  const router = useRouter();
  const xp = useGameStore((state) => state.xp);
  const quests = useGameStore((state) => state.quests);
  const loading = useGameStore((state) => state.loading);
  const error = useGameStore((state) => state.error);
  const discoveredCount = quests.filter((quest) => quest.discovered).length;

  return (
    <Screen>
      <View style={styles.topLine}>
        <View>
          <Text style={styles.eyebrow}>CITYQUEST · GDAŃSK</Text>
          <Text style={styles.heading}>Miasto czeka.</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>CQ</Text>
        </View>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>TWOJA PRZYGODA</Text>
        </View>
        <Text style={styles.heroTitle}>Odkrywaj historie ukryte tuż obok.</Text>
        <Text style={styles.heroBody}>
          Ruszaj przez Gdańsk, odkrywaj miejsca i zdobywaj punkty doświadczenia.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/map')}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>Otwórz mapę <Text>↗</Text></Text>
        </Pressable>
        <View style={styles.heroDecoration}>
          <Text style={styles.compass}>✳</Text>
          <Text style={styles.routeMark}>54°21′N · 18°38′E</Text>
        </View>
      </View>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>DOŚWIADCZENIE</Text>
          <Text style={styles.statValue}>{loading ? '…' : xp} <Text style={styles.xpUnit}>XP</Text></Text>
          <Text style={styles.statHint}>Każde odkrycie ma znaczenie</Text>
        </View>
        <View style={[styles.statCard, styles.progressCard]}>
          <Text style={styles.statLabel}>ODKRYTE PUNKTY</Text>
          <Text style={styles.statValue}>{discoveredCount}<Text style={styles.statSlash}> / {quests.length || '—'}</Text></Text>
          <Text style={styles.statHint}>Twoja mapa wspomnień</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionEyebrow}>NA DOBRY POCZĄTEK</Text>
          <Text style={styles.sectionTitle}>Jak grać?</Text>
        </View>
        <Text style={styles.sectionEmoji}>🧭</Text>
      </View>
      <View style={styles.tipCard}>
        <Text style={styles.tipNumber}>01</Text>
        <View style={styles.tipCopy}>
          <Text style={styles.tipTitle}>Podejdź bliżej</Text>
          <Text style={styles.tipBody}>Szczegóły questu odkryjesz, gdy znajdziesz się w promieniu 25 m.</Text>
        </View>
      </View>
      <View style={styles.tipCard}>
        <Text style={styles.tipNumber}>02</Text>
        <View style={styles.tipCopy}>
          <Text style={styles.tipTitle}>Zbieraj doświadczenie</Text>
          <Text style={styles.tipBody}>Odkrycia zapisują się na urządzeniu i są dostępne offline.</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  eyebrow: { color: colors.forest, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  heading: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 5 },
  avatar: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.forest, fontWeight: '900', fontSize: 14 },
  hero: { minHeight: 270, borderRadius: 28, padding: 22, backgroundColor: colors.forest, overflow: 'hidden', justifyContent: 'center' },
  heroBadge: { alignSelf: 'flex-start', borderRadius: 20, backgroundColor: '#FFFFFF22', paddingHorizontal: 11, paddingVertical: 7, marginBottom: 16 },
  heroBadgeText: { color: '#D8F1E5', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 },
  heroTitle: { maxWidth: 270, color: '#FFFFFF', fontSize: 29, lineHeight: 35, fontWeight: '800' },
  heroBody: { color: '#E1F1E8', fontSize: 14, lineHeight: 21, marginTop: 10, maxWidth: 270 },
  primaryButton: { backgroundColor: '#FFFFFF', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, alignSelf: 'flex-start', marginTop: 18 },
  primaryButtonText: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  heroDecoration: { position: 'absolute', right: -24, bottom: 8, alignItems: 'center', transform: [{ rotate: '-13deg' }] },
  compass: { color: '#FFFFFF20', fontSize: 148, lineHeight: 160 },
  routeMark: { color: '#FFFFFF66', fontSize: 9, fontWeight: '700', letterSpacing: 1.5, marginTop: -18 },
  errorCard: { borderWidth: 1, borderColor: '#E8B7B1', backgroundColor: '#FFF3F1', padding: 13, borderRadius: 14, marginTop: 14 },
  errorText: { color: colors.danger, fontSize: 13, lineHeight: 18 },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 14 },
  statCard: { flex: 1, minHeight: 124, borderRadius: 20, backgroundColor: colors.card, padding: 15, borderWidth: 1, borderColor: colors.line },
  progressCard: { backgroundColor: '#F1F4E9' },
  statLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  statValue: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 10 },
  xpUnit: { color: colors.forest, fontSize: 14 },
  statSlash: { color: colors.muted, fontSize: 17 },
  statHint: { color: colors.muted, fontSize: 10, marginTop: 5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 12 },
  sectionEyebrow: { color: colors.forest, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  sectionTitle: { color: colors.ink, fontSize: 21, fontWeight: '800', marginTop: 4 },
  sectionEmoji: { fontSize: 24 },
  tipCard: { borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, padding: 15, flexDirection: 'row', gap: 14, marginBottom: 10 },
  tipNumber: { color: colors.forest, fontSize: 12, fontWeight: '900', marginTop: 2 },
  tipCopy: { flex: 1 },
  tipTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  tipBody: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
});
