import { ServiceAlert } from '../entities/ServiceAlert';

export interface IServiceAlertRepository {
  getAlerts(): Promise<ServiceAlert[]>;
}
