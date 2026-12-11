import { Tabs } from 'expo-router';
import { colors } from '../../src/presentation/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
          borderTopColor: colors.line,
          backgroundColor: '#FFFFFF',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Start', tabBarLabel: 'Odkrywaj' }} />
      <Tabs.Screen name="map" options={{ title: 'Mapa', tabBarLabel: 'Mapa' }} />
      <Tabs.Screen name="quests" options={{ title: 'Questy', tabBarLabel: 'Questy' }} />
      <Tabs.Screen name="transport" options={{ title: 'Transport', tabBarLabel: 'Odjazdy' }} />
    </Tabs>
  );
}
