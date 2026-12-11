import * as Location from 'expo-location';
import { Coordinates } from '../../domain/entities/Quest';
import { ILocationService } from '../../domain/repositories/ILocationService';

export class ExpoLocationService implements ILocationService {
  async requestForegroundPermissions(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  }

  async hasForegroundPermission(): Promise<boolean> {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status === 'granted';
  }

  async getCurrentPosition(): Promise<Coordinates> {
    if (!(await this.hasForegroundPermission())) {
      throw new Error('Brak uprawnień do lokalizacji. Włącz je w ustawieniach.');
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  }

  async watchPosition(
    onPosition: (position: Coordinates) => void,
  ): Promise<() => void> {
    if (!(await this.hasForegroundPermission())) {
      throw new Error('Brak uprawnień do lokalizacji. Włącz je w ustawieniach.');
    }

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        distanceInterval: 5,
        timeInterval: 3000,
      },
      (location) =>
        onPosition({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        }),
    );
    return () => subscription.remove();
  }
}
