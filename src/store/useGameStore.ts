import { create } from 'zustand';
import { Coordinates, Quest } from '../domain/entities/Quest';
import { IQuestRepository } from '../domain/repositories/IQuestRepository';
import { DiscoverQuestUseCase } from '../use-cases/DiscoverQuestUseCase';
import { GetNearbyQuestsUseCase } from '../use-cases/GetNearbyQuestsUseCase';

interface GameState {
  quests: Quest[];
  nearbyQuests: Quest[] | null;
  xp: number;
  position: Coordinates | null;
  loading: boolean;
  error: string | null;
  pendingDiscoveries: Record<string, boolean>;
  loadGame: (repository: IQuestRepository) => Promise<void>;
  setPosition: (position: Coordinates | null) => void;
  loadNearbyQuests: (
    position: Coordinates,
    useCase: GetNearbyQuestsUseCase,
  ) => Promise<void>;
  discoverQuestOptimistically: (
    questId: string,
    position: Coordinates,
    useCase: DiscoverQuestUseCase,
  ) => Promise<boolean>;
  clearError: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  quests: [],
  nearbyQuests: null,
  xp: 0,
  position: null,
  loading: true,
  error: null,
  pendingDiscoveries: {},

  loadGame: async (repository) => {
    set({ loading: true, error: null });
    try {
      const [quests, xp] = await Promise.all([
        repository.getQuests(),
        repository.getTotalXp(),
      ]);
      set({ quests, xp, loading: false });
    } catch (error) {
      set({
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : 'Nie udało się wczytać postępu gry.',
      });
    }
  },

  setPosition: (position) => set({ position }),

  loadNearbyQuests: async (position, useCase) => {
    try {
      const nearbyQuests = await useCase.execute(position);
      set({ nearbyQuests });
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : 'Nie udało się wyszukać questów w pobliżu.',
      });
    }
  },

  discoverQuestOptimistically: async (questId, position, useCase) => {
    const state = get();
    const quest = state.quests.find((item) => item.id === questId);
    if (!quest || quest.discovered || state.pendingDiscoveries?.[questId]) {
      return false;
    }

    set((current) => ({
      quests: current.quests.map((item) =>
        item.id === questId ? { ...item, discovered: true } : item,
      ),
      nearbyQuests:
        current.nearbyQuests?.map((item) =>
          item.id === questId ? { ...item, discovered: true } : item,
        ) ?? null,
      xp: current.xp + quest.xp,
      pendingDiscoveries: {
        ...current.pendingDiscoveries,
        [questId]: true,
      },
      error: null,
    }));

    try {
      await useCase.execute(quest, position);
      set((current) => {
        const pendingDiscoveries = { ...current.pendingDiscoveries };
        delete pendingDiscoveries[questId];
        return { pendingDiscoveries };
      });
      return true;
    } catch (error) {
      set((current) => {
        const pendingDiscoveries = { ...current.pendingDiscoveries };
        delete pendingDiscoveries[questId];
        return {
          quests: current.quests.map((item) =>
            item.id === questId ? { ...item, discovered: false } : item,
          ),
          nearbyQuests:
            current.nearbyQuests?.map((item) =>
              item.id === questId ? { ...item, discovered: false } : item,
            ) ?? null,
          xp: Math.max(0, current.xp - quest.xp),
          pendingDiscoveries,
          error:
            error instanceof Error
              ? error.message
              : 'Nie udało się zapisać odkrycia questu.',
        };
      });
      return false;
    }
  },

  clearError: () => set({ error: null }),
}));
