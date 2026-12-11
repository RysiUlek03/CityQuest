import { Quest } from '../entities/Quest';

export interface IQuestRepository {
  getQuests(): Promise<Quest[]>;
  getQuestsInBounds(
    minLatitude: number,
    maxLatitude: number,
    minLongitude: number,
    maxLongitude: number,
  ): Promise<Quest[]>;
  discoverQuest(questId: string, discoveredAt: string): Promise<boolean>;
  getTotalXp(): Promise<number>;
}
