import { GetDeparturesUseCase } from '../../use-cases/GetDeparturesUseCase';
import { DiscoverQuestUseCase } from '../../use-cases/DiscoverQuestUseCase';
import { GetActiveServiceAlertsUseCase } from '../../use-cases/GetActiveServiceAlertsUseCase';
import { GetNearbyQuestsUseCase } from '../../use-cases/GetNearbyQuestsUseCase';
import { CkanDepartureRepository } from '../api/CkanDepartureRepository';
import { CkanServiceAlertRepository } from '../api/CkanServiceAlertRepository';
import { ExpoLocationService } from '../location/ExpoLocationService';
import { SqliteQuestRepository } from '../storage/SqliteQuestRepository';

export const questRepository = new SqliteQuestRepository();
export const locationService = new ExpoLocationService();
export const discoverQuestUseCase = new DiscoverQuestUseCase(questRepository);
export const getNearbyQuestsUseCase = new GetNearbyQuestsUseCase(questRepository);
export const getDeparturesUseCase = new GetDeparturesUseCase(
  new CkanDepartureRepository(),
);
export const getActiveServiceAlertsUseCase = new GetActiveServiceAlertsUseCase(
  new CkanServiceAlertRepository(),
);
