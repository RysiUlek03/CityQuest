import { Quest } from '../../domain/entities/Quest';
import { IQuestRepository } from '../../domain/repositories/IQuestRepository';
import { DiscoverQuestUseCase } from '../../use-cases/DiscoverQuestUseCase';
import { useGameStore } from '../useGameStore';

const quest: Quest = {
  id: 'neptune-fountain',
  title: 'Tajemnica Neptuna',
  description: 'Odkryj historię fontanny.',
  category: 'history',
  coordinates: { latitude: 54.348, longitude: 18.6538 },
  xp: 120,
  discovered: false,
};

function createRepository(): jest.Mocked<IQuestRepository> {
  return {
    getQuests: jest.fn(),
    getQuestsInBounds: jest.fn(),
    discoverQuest: jest.fn(),
    getTotalXp: jest.fn(),
  };
}

describe('useGameStore optimistic quest discovery', () => {
  beforeEach(() => {
    useGameStore.setState({
      quests: [quest],
      nearbyQuests: [quest],
      xp: 0,
      position: quest.coordinates,
      loading: false,
      error: null,
      pendingDiscoveries: {},
    });
  });

  it('updates the visible state before SQLite resolves, then keeps it on success', async () => {
    const repository = createRepository();
    let finishWrite: ((discovered: boolean) => void) | undefined;
    repository.discoverQuest.mockImplementation(
      () =>
        new Promise<boolean>((resolve) => {
          finishWrite = resolve;
        }),
    );
    const useCase = new DiscoverQuestUseCase(repository);
    const operation = useGameStore
      .getState()
      .discoverQuestOptimistically(quest.id, quest.coordinates, useCase);

    expect(useGameStore.getState().quests[0].discovered).toBe(true);
    expect(useGameStore.getState().xp).toBe(quest.xp);
    expect(useGameStore.getState().pendingDiscoveries[quest.id]).toBe(true);

    finishWrite?.(true);
    await expect(operation).resolves.toBe(true);
    expect(useGameStore.getState().xp).toBe(quest.xp);
    expect(useGameStore.getState().pendingDiscoveries[quest.id]).toBeUndefined();
  });

  it('rolls back quest and XP when persistent storage rejects the write', async () => {
    const repository = createRepository();
    repository.discoverQuest.mockRejectedValue(new Error('SQLite unavailable'));
    const useCase = new DiscoverQuestUseCase(repository);

    await expect(
      useGameStore
        .getState()
        .discoverQuestOptimistically(quest.id, quest.coordinates, useCase),
    ).resolves.toBe(false);

    expect(useGameStore.getState().quests[0].discovered).toBe(false);
    expect(useGameStore.getState().nearbyQuests?.[0].discovered).toBe(false);
    expect(useGameStore.getState().xp).toBe(0);
    expect(useGameStore.getState().error).toBe('SQLite unavailable');
    expect(useGameStore.getState().pendingDiscoveries[quest.id]).toBeUndefined();
  });
});
