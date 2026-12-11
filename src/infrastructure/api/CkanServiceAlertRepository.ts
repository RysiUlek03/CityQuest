import { ServiceAlert } from '../../domain/entities/ServiceAlert';
import { IServiceAlertRepository } from '../../domain/repositories/IServiceAlertRepository';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function requireString(
  record: Record<string, unknown>,
  key: string,
  index: number,
): string {
  const value = record[key];
  if (typeof value !== 'string') {
    throw new Error(`Pole ${key} komunikatu ${index + 1} ma nieprawidłowy format.`);
  }
  return value;
}

export class CkanServiceAlertRepository implements IServiceAlertRepository {
  async getAlerts(): Promise<ServiceAlert[]> {
    const response = await fetch(
      'https://files.cloudgdansk.pl/d/otwarte-dane/ztm/bsk.json?v=2',
    );
    if (!response.ok) {
      throw new Error(`Nie udało się pobrać komunikatów ZTM (HTTP ${response.status}).`);
    }

    const payload: unknown = await response.json();
    if (
      !isRecord(payload) ||
      !Array.isArray(payload.results) ||
      !payload.results.every(isRecord)
    ) {
      throw new Error('Odpowiedź komunikatów ZTM ma nieoczekiwany format.');
    }

    return payload.results.map((record, index) => {
      const lineNumbers = record.lineNumbers;
      if (
        lineNumbers !== undefined &&
        lineNumbers !== null &&
        (!Array.isArray(lineNumbers) ||
          !lineNumbers.every((line) => typeof line === 'string'))
      ) {
        throw new Error(`Lista linii komunikatu ${index + 1} jest nieprawidłowa.`);
      }

      const summary =
        typeof record.summary === 'string' && record.summary.length > 0
          ? record.summary
          : typeof record.content === 'string'
            ? record.content
            : '';
      return {
        title: requireString(record, 'title', index),
        summary,
        lines: lineNumbers ?? [],
        url: typeof record.url === 'string' ? record.url : undefined,
        publishFrom: requireString(record, 'publishFrom', index),
        publishTo: requireString(record, 'publishTo', index),
      };
    });
  }
}
