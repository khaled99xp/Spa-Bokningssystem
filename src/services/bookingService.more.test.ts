import {
  saveBooking,
  getBookings,
  getDayAvailability,
  isTimeSlotAvailable,
  createBooking,
  canCancelBooking,
} from './bookingService';
import { Booking, SwedishHoliday } from '../types';

describe('bookingService additional tests', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.useRealTimers();
  });

  test('saveBooking prevents duplicate for same date/timeSlot/packageType', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const base: Booking = {
      id: '1',
      bookingNumber: 'SPA-000000-XXXX',
      date: '2025-08-13',
      timeSlot: 'FM',
      packageType: 'varm',
      customerName: 'A',
      email: 'a@example.com',
      phone: '1',
      paymentMethod: 'card',
      createdAt: new Date().toISOString(),
      price: 100,
      status: 'pending',
    };
    // first save
    expect(saveBooking(base)).toBe(true);
    // duplicate
    const dup: Booking = { ...base, id: '2' };
    expect(saveBooking(dup)).toBe(false);
    expect(getBookings().length).toBe(1);
    warnSpy.mockRestore();
  });

  test('getDayAvailability marks Monday as closed', () => {
    const mondayStr = '2025-08-11';
    const availability = getDayAvailability(mondayStr, []);
    expect(availability.isMonday).toBe(true);
    expect(availability.isOpen).toBe(false);
  });

  test('getDayAvailability marks official holiday (not sunday) as closed', () => {
    const dateStr = '2025-06-06';
    const holidays: SwedishHoliday[] = [
      {
        datum: '2025-06-06',
        veckodag: 'fredag',
        'röd dag': 'Ja',
        helgdag: 'Sveriges nationaldag',
      } as any,
    ];
    const availability = getDayAvailability(dateStr, holidays);
    expect(availability.isHoliday).toBe(true);
    expect(availability.isOpen).toBe(false);
  });

  test('isTimeSlotAvailable true when open and not booked', () => {
    const dateStr = '2025-08-12';
    const holidays: SwedishHoliday[] = [];
    const available = isTimeSlotAvailable(dateStr, 'FM', 'varm', holidays);
    expect(available).toBe(true);
  });

  test('canCancelBooking returns true when >= 48 hours before start', () => {
    jest.useFakeTimers();
    const now = new Date('2025-08-13T08:00:00');
    jest.setSystemTime(now);
    const booking = createBooking({
      bookingNumber: 'temp' as any, // ignored by createBooking signature, but TypeScript workaround
      // The signature omits bookingNumber; we provide required fields below
      customerName: 'A' as any,
      email: 'a@example.com' as any,
      phone: '1' as any,
      paymentMethod: 'card' as any,
      date: '2025-08-15',
      timeSlot: 'FM',
      packageType: 'varm',
      price: 100 as any,
      status: 'pending' as any,
    } as any);
    expect(canCancelBooking(booking)).toBe(true);
  });

  test('canCancelBooking returns false when < 48 hours before start', () => {
    jest.useFakeTimers();
    const now = new Date('2025-08-13T08:00:00');
    jest.setSystemTime(now);
    const booking = createBooking({
      customerName: 'A' as any,
      email: 'a@example.com' as any,
      phone: '1' as any,
      paymentMethod: 'card' as any,
      date: '2025-08-14',
      timeSlot: 'FM',
      packageType: 'varm',
      price: 100 as any,
      status: 'pending' as any,
    } as any);
    expect(canCancelBooking(booking)).toBe(false);
  });
});
