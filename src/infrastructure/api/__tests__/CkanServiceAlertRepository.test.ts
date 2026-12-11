import { CkanServiceAlertRepository } from '../CkanServiceAlertRepository';

describe('CkanServiceAlertRepository', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('handles nullable optional fields in the CKAN response', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          {
            title: 'Komunikat',
            summary: null,
            content: '<p>Treść komunikatu</p>',
            lineNumbers: null,
            url: null,
            publishFrom: '2026-12-11 12:00:00',
            publishTo: '2026-12-11 13:00:00',
          },
        ],
      }),
    } as Response);

    await expect(new CkanServiceAlertRepository().getAlerts()).resolves.toEqual([
      {
        title: 'Komunikat',
        summary: '<p>Treść komunikatu</p>',
        lines: [],
        url: undefined,
        publishFrom: '2026-12-11 12:00:00',
        publishTo: '2026-12-11 13:00:00',
      },
    ]);
  });
});
