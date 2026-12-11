import { Coordinates, Quest } from '../domain/entities/Quest';
import { IQuestRepository } from '../domain/repositories/IQuestRepository';
import { distanceBetween } from '../domain/utils/distanceCalculator';

const METERS_PER_DEGREE_LATITUDE = 111_320;

export class GetNearbyQuestsUseCase {
  constructor(private readonly questRepository: IQuestRepository) {}

  async execute(
    position: Coordinates,
    radiusInMeters = 1500,
  ): Promise<Quest[]> {
    if (!Number.isFinite(radiusInMeters) || radiusInMeters <= 0) {
      throw new Error('Promień wyszukiwania musi być większy od zera.');
    }

    const latitudeDelta = radiusInMeters / METERS_PER_DEGREE_LATITUDE;
    const longitudeScale = Math.cos((position.latitude * Math.PI) / 180);
    if (Math.abs(longitudeScale) < 0.000001) {
      throw new Error('Nie można wyznaczyć obszaru wyszukiwania dla tej szerokości geograficznej.');
    }
    const longitudeDelta =
      radiusInMeters / (METERS_PER_DEGREE_LATITUDE * Math.abs(longitudeScale));

    const candidates = await this.questRepository.getQuestsInBounds(
      position.latitude - latitudeDelta,
      position.latitude + latitudeDelta,
      position.longitude - longitudeDelta,
      position.longitude + longitudeDelta,
    );
    return candidates.filter(
      (quest) => distanceBetween(position, quest.coordinates) <= radiusInMeters,
    );
  }
}
