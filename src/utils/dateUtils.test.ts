import { formatDateLocal, parseLocalDateString } from './dateUtils';

describe('dateUtils', () => {
  test('formatDateLocal formats YYYY-MM-DD', () => {
    const d = new Date(2025, 7, 13); // 2025-08-13
    expect(formatDateLocal(d)).toBe('2025-08-13');
  });

  test('parseLocalDateString parses YYYY-MM-DD to local date at midnight', () => {
    const d = parseLocalDateString('2025-08-13');
    expect(d.getFullYear()).toBe(2025);
    expect(d.getMonth()).toBe(7);
    expect(d.getDate()).toBe(13);
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
  });
});
