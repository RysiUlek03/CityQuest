import { ServiceAlert } from '../domain/entities/ServiceAlert';
import { IServiceAlertRepository } from '../domain/repositories/IServiceAlertRepository';

export class GetActiveServiceAlertsUseCase {
  constructor(
    private readonly alertRepository: IServiceAlertRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(): Promise<ServiceAlert[]> {
    const now = this.now().getTime();
    const alerts = await this.alertRepository.getAlerts();
    return alerts
      .filter((alert) => {
        const startsAt = Date.parse(alert.publishFrom.replace(' ', 'T'));
        const endsAt = Date.parse(alert.publishTo.replace(' ', 'T'));
        return (
          Number.isFinite(startsAt) &&
          Number.isFinite(endsAt) &&
          startsAt <= now &&
          now <= endsAt
        );
      })
      .sort(
        (first, second) =>
          Date.parse(second.publishFrom.replace(' ', 'T')) -
          Date.parse(first.publishFrom.replace(' ', 'T')),
      );
  }
}
