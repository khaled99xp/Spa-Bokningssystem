import {
  getSwedishHolidays,
  getSwedishHolidaysForMonth,
  isHoliday,
  isMonday,
  isSpaOpen,
} from './holidayService';
import { SwedishHoliday } from '../types';

describe('holidayService API functions', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    jest.resetAllMocks();
    global.fetch = originalFetch as any;
  });

  test('getSwedishHolidays fetches by year and returns dagar', async () => {
    const mockData = { dagar: [{ datum: '2025-01-01', 'röd dag': 'Ja', helgdag: 'Nyårsdagen' }] };
    global.fetch = jest.fn().mockResolvedValue({ json: async () => mockData } as any);

    const result = await getSwedishHolidays(2025);
    expect(global.fetch).toHaveBeenCalledWith('https://api.dryg.net/dagar/v2.1/2025');
    expect(result).toEqual(mockData.dagar);
  });

  test('getSwedishHolidays handles error and returns empty array', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest.fn().mockRejectedValue(new Error('network'));
    const result = await getSwedishHolidays(2025);
    expect(result).toEqual([]);
    errorSpy.mockRestore();
  });

  test('getSwedishHolidaysForMonth fetches by year/month and returns dagar', async () => {
    const mockData = { dagar: [{ datum: '2025-08-01', 'röd dag': 'Nej' }] };
    global.fetch = jest.fn().mockResolvedValue({ json: async () => mockData } as any);

    const result = await getSwedishHolidaysForMonth(2025, 8);
    expect(global.fetch).toHaveBeenCalledWith('https://api.dryg.net/dagar/v2.1/2025/08');
    expect(result).toEqual(mockData.dagar);
  });

  test('isHoliday detects röd dag correctly', () => {
    const holidays: SwedishHoliday[] = [
      {
        datum: '2025-06-06',
        veckodag: 'fredag',
        'röd dag': 'Ja',
        helgdag: 'Sveriges nationaldag',
      } as any,
    ];
    expect(isHoliday(new Date(2025, 5, 6), holidays)).toBe(true);
    expect(isHoliday(new Date(2025, 5, 7), holidays)).toBe(false);
  });

  test('isMonday detects Monday', () => {
    const monday = new Date(2025, 7, 11); // 2025-08-11 is Monday
    const tuesday = new Date(2025, 7, 12);
    expect(isMonday(monday)).toBe(true);
    expect(isMonday(tuesday)).toBe(false);
  });

  test('isSpaOpen returns false on Monday and holidays', () => {
    const monday = new Date(2025, 7, 11);
    const holidayDate = new Date(2025, 0, 1);
    const holidays: SwedishHoliday[] = [
      { datum: '2025-01-01', veckodag: 'onsdag', 'röd dag': 'Ja', helgdag: 'Nyårsdagen' } as any,
    ];

    expect(isSpaOpen(monday, [])).toBe(false);
    expect(isSpaOpen(holidayDate, holidays)).toBe(false);
  });
});
