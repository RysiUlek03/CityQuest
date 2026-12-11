import { Departure } from '../entities/Departure';

export interface IDepartureRepository {
  getDepartures(stopId: number): Promise<Departure[]>;
}
