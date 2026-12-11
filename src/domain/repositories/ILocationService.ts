import { Coordinates } from '../entities/Quest';

export interface ILocationService {
  requestForegroundPermissions(): Promise<boolean>;
  hasForegroundPermission(): Promise<boolean>;
  getCurrentPosition(): Promise<Coordinates>;
  watchPosition(
    onPosition: (position: Coordinates) => void,
  ): Promise<() => void>;
}
