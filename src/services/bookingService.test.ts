import { getTimeWindowForTimeSlot, getBookingDateAt, canCancelBooking } from './bookingService';

describe('bookingService time slot helpers', () => {
  test('getTimeWindowForTimeSlot returns correct windows', () => {
    expect(getTimeWindowForTimeSlot('FM')).toEqual({
      start: { hour: 9, minute: 0 },
      end: { hour: 12, minute: 0 },
    });
    expect(getTimeWindowForTimeSlot('EM')).toEqual({
      start: { hour: 13, minute: 0 },
      end: { hour: 16, minute: 0 },
    });
    expect(getTimeWindowForTimeSlot('kväll')).toEqual({
      start: { hour: 17, minute: 0 },
      end: { hour: 20, minute: 0 },
    });
  });

  test('getBookingDateAt composes date with slot start/end', () => {
    const dateStr = '2025-08-13';
    const start = getBookingDateAt(dateStr, 'FM', 'start');
    expect(start.getFullYear()).toBe(2025);
    expect(start.getMonth()).toBe(7); // August is 7 (0-indexed)
    expect(start.getDate()).toBe(13);
    expect(start.getHours()).toBe(9);
    expect(start.getMinutes()).toBe(0);
  });
});
