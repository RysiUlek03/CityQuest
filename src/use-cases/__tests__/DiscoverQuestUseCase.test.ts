import { Quest } from '../../domain/entities/Quest';
import { IQuestRepository } from '../../domain/repositories/IQuestRepository';
import { DiscoverQuestUseCase } from '../DiscoverQuestUseCase';

const quest: Quest = {
  id: 'neptune-fountain',
  title: 'Tajemnica Neptuna',
  description: 'Odkryj historię fontanny.',
  category: 'history',
  coordinates: { latitude: 54.348, longitude: 18.6538 },
  xp: 120,
  discovered: false,
};

describe('DiscoverQuestUseCase', () => {
  let repository: jest.Mocked<IQuestRepository>;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-10-15T12:00:00.000Z'));
    repository = {
      getQuests: jest.fn(),
      getQuestsInBounds: jest.fn(),
      discoverQuest: jest.fn().mockResolvedValue(true),
      getTotalXp: jest.fn(),
    };
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('persists an eligible discovery with the current time', async () => {
    const useCase = new DiscoverQuestUseCase(repository);
    await useCase.execute(quest, { latitude: 54.348, longitude: 18.6538 });
    expect(repository.discoverQuest).toHaveBeenCalledWith(
      quest.id,
      '2026-10-15T12:00:00.000Z',
    );
  });

  it('rejects discovery when the player is farther than 25 metres', async () => {
    const useCase = new DiscoverQuestUseCase(repository);
    await expect(
      useCase.execute(quest, { latitude: 54.3485, longitude: 18.6538 }),
    ).rejects.toThrow('Podejdź bliżej, aby odkryć ten quest');
    expect(repository.discoverQuest).not.toHaveBeenCalled();
  });

  it('does not round a position outside the 25 metre reveal boundary inward', async () => {
    const useCase = new DiscoverQuestUseCase(repository);
    await expect(
      useCase.execute(quest, {
        latitude: quest.coordinates.latitude + 25.4 / 111_195,
        longitude: quest.coordinates.longitude,
      }),
    ).rejects.toThrow('Podejdź bliżej, aby odkryć ten quest');
    expect(repository.discoverQuest).not.toHaveBeenCalled();
  });

  it('does not award XP for a quest already discovered in memory', async () => {
    const useCase = new DiscoverQuestUseCase(repository);
    await expect(
      useCase.execute({ ...quest, discovered: true }, quest.coordinates),
    ).rejects.toThrow('Ten quest został już odkryty.');
    expect(repository.discoverQuest).not.toHaveBeenCalled();
  });

  it('rejects duplicate discoveries reported by persistent storage', async () => {
    repository.discoverQuest.mockResolvedValue(false);
    const useCase = new DiscoverQuestUseCase(repository);
    await expect(useCase.execute(quest, quest.coordinates)).rejects.toThrow(
      'Ten quest został już odkryty.',
    );
  });
});
