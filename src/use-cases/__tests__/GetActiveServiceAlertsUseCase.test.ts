import { ServiceAlert } from '../../domain/entities/ServiceAlert';
import { IServiceAlertRepository } from '../../domain/repositories/IServiceAlertRepository';
import { GetActiveServiceAlertsUseCase } from '../GetActiveServiceAlertsUseCase';

describe('GetActiveServiceAlertsUseCase', () => {
  let repository: jest.Mocked<IServiceAlertRepository>;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-10-15T12:00:00'));
    repository = { getAlerts: jest.fn() };
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns alerts that are published now and excludes queued or expired alerts', async () => {
    const alerts: ServiceAlert[] = [
      {
        title: 'Aktywny komunikat',
        summary: '',
        lines: ['2'],
        publishFrom: '2026-10-15 11:00:00',
        publishTo: '2026-10-15 13:00:00',
      },
      {
        title: 'Zaplanowany komunikat',
        summary: '',
        lines: ['3'],
        publishFrom: '2026-10-15 12:01:00',
        publishTo: '2026-10-15 13:00:00',
      },
      {
        title: 'Nieaktualny komunikat',
        summary: '',
        lines: ['5'],
        publishFrom: '2026-10-15 10:00:00',
        publishTo: '2026-10-15 11:59:59',
      },
    ];
    repository.getAlerts.mockResolvedValue(alerts);
    const useCase = new GetActiveServiceAlertsUseCase(repository);

    await expect(useCase.execute()).resolves.toEqual([alerts[0]]);
  });

  it('sorts active messages by newest publication first', async () => {
    const older: ServiceAlert = {
      title: 'Starszy',
      summary: '',
      lines: [],
      publishFrom: '2026-10-15 10:00:00',
      publishTo: '2026-10-15 14:00:00',
    };
    const newer: ServiceAlert = {
      ...older,
      title: 'Nowszy',
      publishFrom: '2026-10-15 11:30:00',
    };
    repository.getAlerts.mockResolvedValue([older, newer]);

    await expect(
      new GetActiveServiceAlertsUseCase(repository).execute(),
    ).resolves.toEqual([newer, older]);
  });
});
