import { Coordinates, Quest } from '../domain/entities/Quest';
import { IQuestRepository } from '../domain/repositories/IQuestRepository';
import { distanceBetween } from '../domain/utils/distanceCalculator';
import { isQuestRevealed } from '../domain/utils/questVisibility';

export class DiscoverQuestUseCase {
  constructor(
    private readonly questRepository: IQuestRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(quest: Quest, currentPosition: Coordinates): Promise<void> {
    const distance = distanceBetween(currentPosition, quest.coordinates);
    if (!isQuestRevealed(distance)) {
      throw new Error('Podejdź bliżej, aby odkryć ten quest (wymagane ≤ 25 m).');
    }

    if (quest.discovered) {
      throw new Error('Ten quest został już odkryty.');
    }

    const wasDiscovered = await this.questRepository.discoverQuest(
      quest.id,
      this.now().toISOString(),
    );
    if (!wasDiscovered) {
      throw new Error('Ten quest został już odkryty.');
    }
  }
}
