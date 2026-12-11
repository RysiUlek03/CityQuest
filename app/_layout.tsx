import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { questRepository } from '../src/infrastructure/di/container';
import { useGameStore } from '../src/store/useGameStore';
import { colors } from '../src/presentation/theme';

export default function RootLayout() {
  const loadGame = useGameStore((state) => state.loadGame);

  useEffect(() => {
    void loadGame(questRepository);
  }, [loadGame]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
