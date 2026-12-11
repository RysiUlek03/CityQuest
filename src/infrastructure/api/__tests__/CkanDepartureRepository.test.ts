import { CkanDepartureRepository } from '../CkanDepartureRepository';

describe('CkanDepartureRepository', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('maps ZTM real-time fields to the app departure model', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        departures: [
          {
            routeShortName: '3',
            headsign: 'Łostowice Świętokrz.',
            theoreticalTime: '2026-12-11T13:13:00Z',
            estimatedTime: '2026-12-11T13:21:19Z',
          },
        ],
      }),
    } as Response);

    const departures = await new CkanDepartureRepository().getDepartures(2072);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://ckan2.multimediagdansk.pl/departures?stopId=2072',
    );
    expect(departures).toHaveLength(1);
    expect(departures[0]).toMatchObject({
      route: '3',
      destination: 'Łostowice Świętokrz.',
    });
    expect(departures[0].plannedTime).toMatch(/^\d{2}:\d{2}$/);
    expect(departures[0].estimatedTime).toMatch(/^\d{2}:\d{2}$/);
  });
});
