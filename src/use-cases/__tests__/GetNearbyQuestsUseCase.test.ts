import { Quest } from '../../domain/entities/Quest';
import { IQuestRepository } from '../../domain/repositories/IQuestRepository';
import { GetNearbyQuestsUseCase } from '../GetNearbyQuestsUseCase';

const nearbyQuest: Quest = {
  id: 'near',
  title: 'W pobliżu',
  description: '',
  category: 'history',
  coordinates: { latitude: 54.352, longitude: 18.646 },
  xp: 100,
  discovered: false,
};

const outsideQuest: Quest = {
  ...nearbyQuest,
  id: 'outside',
  coordinates: { latitude: 54.38, longitude: 18.646 },
};

describe('GetNearbyQuestsUseCase', () => {
  it('uses a bounded index query and filters candidates by actual distance', async () => {
    const repository: jest.Mocked<IQuestRepository> = {
      getQuests: jest.fn(),
      getQuestsInBounds: jest.fn().mockResolvedValue([nearbyQuest, outsideQuest]),
      discoverQuest: jest.fn(),
      getTotalXp: jest.fn(),
    };
    const position = { latitude: 54.352, longitude: 18.646 };
    const results = await new GetNearbyQuestsUseCase(repository).execute(
      position,
      1500,
    );

    expect(results).toEqual([nearbyQuest]);
    expect(repository.getQuestsInBounds).toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
    );
    expect(repository.getQuestsInBounds.mock.calls[0][0]).toBeLessThan(
      position.latitude,
    );
  });

  it('rejects a non-positive radius before querying storage', async () => {
    const repository: jest.Mocked<IQuestRepository> = {
      getQuests: jest.fn(),
      getQuestsInBounds: jest.fn(),
      discoverQuest: jest.fn(),
      getTotalXp: jest.fn(),
    };

    await expect(
      new GetNearbyQuestsUseCase(repository).execute(
        { latitude: 54.352, longitude: 18.646 },
        0,
      ),
    ).rejects.toThrow('Promień wyszukiwania musi być większy od zera.');
    expect(repository.getQuestsInBounds).not.toHaveBeenCalled();
  });
});
