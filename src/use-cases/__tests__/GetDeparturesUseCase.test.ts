import { IDepartureRepository } from '../../domain/repositories/IDepartureRepository';
import { GetDeparturesUseCase } from '../GetDeparturesUseCase';

describe('GetDeparturesUseCase', () => {
  it('rejects invalid stop identifiers without calling the API repository', async () => {
    const repository: jest.Mocked<IDepartureRepository> = {
      getDepartures: jest.fn(),
    };
    const useCase = new GetDeparturesUseCase(repository);
    expect(() => useCase.execute(0)).toThrow('Podaj prawidłowy numer przystanku.');
    expect(repository.getDepartures).not.toHaveBeenCalled();
  });

  it('requests departures for the selected stop', async () => {
    const departures = [{ route: '10', destination: 'Brętowo', plannedTime: '12:30' }];
    const repository: jest.Mocked<IDepartureRepository> = {
      getDepartures: jest.fn().mockResolvedValue(departures),
    };
    const useCase = new GetDeparturesUseCase(repository);
    await expect(useCase.execute(2072)).resolves.toEqual(departures);
    expect(repository.getDepartures).toHaveBeenCalledWith(2072);
  });
});
