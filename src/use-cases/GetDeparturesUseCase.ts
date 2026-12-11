import { Departure } from '../domain/entities/Departure';
import { IDepartureRepository } from '../domain/repositories/IDepartureRepository';

export class GetDeparturesUseCase {
  constructor(private readonly departureRepository: IDepartureRepository) {}

  execute(stopId: number): Promise<Departure[]> {
    if (!Number.isInteger(stopId) || stopId <= 0) {
      throw new Error('Podaj prawidłowy numer przystanku.');
    }
    return this.departureRepository.getDepartures(stopId);
  }
}
