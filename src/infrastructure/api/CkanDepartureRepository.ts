import { Departure } from '../../domain/entities/Departure';
import { IDepartureRepository } from '../../domain/repositories/IDepartureRepository';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getString(
  record: Record<string, unknown>,
  keys: string[],
): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }
  }
  return undefined;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (!Number.isNaN(date.getTime()) && value.includes('T')) {
    return date.toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Warsaw',
    });
  }
  return value;
}

function extractRows(payload: unknown): Record<string, unknown>[] {
  const rows = Array.isArray(payload)
    ? payload
    : isRecord(payload)
      ? payload.departures ?? payload.result ?? payload.data
      : undefined;

  if (!Array.isArray(rows) || !rows.every(isRecord)) {
    throw new Error('Odpowiedź API odjazdów ma nieoczekiwany format.');
  }
  return rows;
}

export class CkanDepartureRepository implements IDepartureRepository {
  async getDepartures(stopId: number): Promise<Departure[]> {
    const response = await fetch(
      `https://ckan2.multimediagdansk.pl/departures?stopId=${encodeURIComponent(String(stopId))}`,
    );
    if (!response.ok) {
      throw new Error(`Nie udało się pobrać odjazdów (HTTP ${response.status}).`);
    }

    const rows = extractRows(await response.json());
    return rows.map((row, index) => {
      const route = getString(row, ['routeShortName', 'route', 'line', 'routeId']);
      const destination = getString(row, ['headsign', 'destination', 'direction']);
      const plannedTime = getString(row, [
        'plannedTime',
        'theoreticalTime',
        'departureTime',
        'time',
      ]);
      if (!route || !destination || !plannedTime) {
        throw new Error(`Dane odjazdu ${index + 1} są niekompletne.`);
      }

      return {
        route,
        destination,
        plannedTime: formatTime(plannedTime),
        estimatedTime: (() => {
          const estimatedTime = getString(row, ['estimatedTime', 'realtime', 'realTime']);
          return estimatedTime ? formatTime(estimatedTime) : undefined;
        })(),
        platform: getString(row, ['platform', 'stopPlatform']),
      };
    });
  }
}
