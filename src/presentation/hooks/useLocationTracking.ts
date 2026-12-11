import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { locationService, getNearbyQuestsUseCase } from '../../infrastructure/di/container';
import { useGameStore } from '../../store/useGameStore';

export function useLocationTracking() {
  const position = useGameStore((state) => state.position);
  const setPosition = useGameStore((state) => state.setPosition);
  const loadNearbyQuests = useGameStore((state) => state.loadNearbyQuests);
  const hasKnownPosition = position !== null;
  const [tracking, setTracking] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updatePosition = useCallback(
    async (latitude: number, longitude: number) => {
      const currentPosition = { latitude, longitude };
      setPosition(currentPosition);
      await loadNearbyQuests(currentPosition, getNearbyQuestsUseCase);
    },
    [loadNearbyQuests, setPosition],
  );

  const startTracking = useCallback(async () => {
    setLocating(true);
    setError(null);
    try {
      const allowed = await locationService.requestForegroundPermissions();
      if (!allowed) {
        setTracking(false);
        setPosition(null);
        throw new Error(
          'Zezwól aplikacji na dostęp do lokalizacji, aby korzystać z questów w pobliżu.',
        );
      }

      const currentPosition = await locationService.getCurrentPosition();
      await updatePosition(
        currentPosition.latitude,
        currentPosition.longitude,
      );
      setTracking(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Nie udało się pobrać lokalizacji.',
      );
    } finally {
      setLocating(false);
    }
  }, [setPosition, updatePosition]);

  useFocusEffect(
    useCallback(() => {
      if (!tracking && !hasKnownPosition) return undefined;

      let active = true;
      let appIsActive = AppState.currentState === 'active';
      let stopWatching: (() => void) | undefined;
      let startingWatch = false;

      const startWatching = async () => {
        if (!active || !appIsActive || stopWatching || startingWatch) return;
        startingWatch = true;
        try {
          if (!(await locationService.hasForegroundPermission())) {
            if (active) {
              setTracking(false);
              setPosition(null);
              setError(
                'Dostęp do lokalizacji został wyłączony. Włącz go ponownie, aby odkrywać questy.',
              );
            }
            return;
          }

          setError(null);
          const currentPosition = await locationService.getCurrentPosition();
          if (active && appIsActive) {
            await updatePosition(
              currentPosition.latitude,
              currentPosition.longitude,
            );
          }
          if (!active || !appIsActive) return;

          const unsubscribe = await locationService.watchPosition(
            (nextPosition) => {
              if (active && appIsActive) {
                void updatePosition(
                  nextPosition.latitude,
                  nextPosition.longitude,
                );
              }
            },
          );

          if (active && appIsActive) {
            stopWatching = unsubscribe;
          } else {
            unsubscribe();
          }
        } finally {
          startingWatch = false;
        }
      };

      const handleWatchError = (cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Nie udało się uruchomić śledzenia lokalizacji.',
          );
        }
      };

      const appStateSubscription = AppState.addEventListener(
        'change',
        (nextAppState) => {
          if (nextAppState === 'active') {
            appIsActive = true;
            void startWatching().catch(handleWatchError);
          } else {
            appIsActive = false;
            stopWatching?.();
            stopWatching = undefined;
          }
        },
      );
      void startWatching().catch(handleWatchError);

      return () => {
        active = false;
        appStateSubscription.remove();
        stopWatching?.();
      };
    }, [hasKnownPosition, tracking, updatePosition]),
  );

  return { position, locating, error, startTracking };
}
