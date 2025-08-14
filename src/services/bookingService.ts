import { Booking, DayAvailability, SwedishHoliday } from '../types';
import { STORAGE_KEYS } from '../constants';
import { parseLocalDateString, formatDateLocal } from '../utils/dateUtils';

const BOOKINGS_STORAGE_KEY = STORAGE_KEYS.BOOKINGS;

export const getBookings = (): Booking[] => {
  try {
    const stored = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading bookings:', error);
    return [];
  }
};

export const saveBooking = (booking: Booking): boolean => {
  try {
    const bookings = getBookings();
    // Affärsregel: ett paket kan bokas endast en gång per tidslucka och dag
    const duplicate = bookings.some(
      (b) =>
        b.date === booking.date &&
        b.timeSlot === booking.timeSlot &&
        b.packageType === booking.packageType
    );
    if (duplicate) {
      // eslint-disable-next-line no-console
      console.warn('Duplicate booking prevented for same date/timeSlot/packageType', booking);
      return false;
    }
    // Vi hindrar inte längre samma person/webbläsare från att boka det andra paketet för samma tidslucka
    bookings.push(booking);
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    return true;
  } catch (error) {
    return false;
  }
};

export const deleteBooking = (bookingId: string): boolean => {
  try {
    const bookings = getBookings();
    const filteredBookings = bookings.filter((b) => b.id !== bookingId);
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(filteredBookings));
    return true;
  } catch (error) {
    console.error('Error deleting booking:', error);
    return false;
  }
};

export const getDayAvailability = (
  dateStr: string,
  holidays: SwedishHoliday[]
): DayAvailability => {
  const date = parseLocalDateString(dateStr);
  const dayOfWeek = date.getDay();
  const isMondayDay = dayOfWeek === 1;
  const isWeekendDay = dayOfWeek === 0 || dayOfWeek === 6; // Sunday(0) or Saturday(6)

  // Official holiday (exclude regular Sundays from being marked red)
  // api.dryg.net marks Sundays as 'röd dag' too. We only want true holidays ("helgdag" not equal to 'söndag').
  const matchedHoliday =
    holidays && holidays.length > 0 ? holidays.find((h) => h.datum === dateStr) : undefined;
  const isOfficialHolidayDay =
    !!matchedHoliday &&
    matchedHoliday['röd dag'] === 'Ja' &&
    !!matchedHoliday.helgdag &&
    matchedHoliday.helgdag.toLowerCase() !== 'söndag';

  const dayBookings = getBookings().filter((b) => b.date === dateStr);

  const timeSlots = {
    FM: {
      varm: !dayBookings.some((b) => b.timeSlot === 'FM' && b.packageType === 'varm'),
      kall: !dayBookings.some((b) => b.timeSlot === 'FM' && b.packageType === 'kall'),
    },
    EM: {
      varm: !dayBookings.some((b) => b.timeSlot === 'EM' && b.packageType === 'varm'),
      kall: !dayBookings.some((b) => b.timeSlot === 'EM' && b.packageType === 'kall'),
    },
    kväll: {
      varm: !dayBookings.some((b) => b.timeSlot === 'kväll' && b.packageType === 'varm'),
      kall: !dayBookings.some((b) => b.timeSlot === 'kväll' && b.packageType === 'kall'),
    },
  };

  const result = {
    // Open on weekends unless it's an official holiday
    isOpen: !isMondayDay && !isOfficialHolidayDay,
    isMonday: isMondayDay,
    isWeekend: isWeekendDay,
    isHoliday: isOfficialHolidayDay,
    timeSlots,
  };

  // debug: getDayAvailability

  return result;
};

export const isTimeSlotAvailable = (
  dateStr: string,
  timeSlot: 'FM' | 'EM' | 'kväll',
  packageType: 'varm' | 'kall',
  holidays: SwedishHoliday[]
): boolean => {
  const availability = getDayAvailability(dateStr, holidays);
  return availability.isOpen && availability.timeSlots[timeSlot][packageType];
};

export const createBooking = (
  bookingData: Omit<Booking, 'id' | 'createdAt' | 'bookingNumber'>
): Booking => {
  const booking: Booking = {
    ...bookingData,
    id: generateBookingId(),
    bookingNumber: generateHumanReadableBookingNumber(),
    createdAt: new Date().toISOString(),
  };
  return booking;
};

export const canCancelBooking = (booking: Booking): boolean => {
  const start = getBookingDateAt(booking.date, booking.timeSlot as 'FM' | 'EM' | 'kväll', 'start');
  const now = new Date();
  const timeDiff = start.getTime() - now.getTime();
  const hoursDiff = timeDiff / (1000 * 60 * 60);
  return hoursDiff >= 48;
};

const generateBookingId = (): string => {
  return 'booking_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

const generateHumanReadableBookingNumber = (): string => {
  const now = new Date();
  const yyyy = now.getFullYear().toString().slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.random()
    .toString(36)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
  return `SPA-${yyyy}${mm}${dd}-${rand}`;
};

// Helpers to handle time-of-day for each time slot
export const getTimeWindowForTimeSlot = (timeSlot: 'FM' | 'EM' | 'kväll') => {
  switch (timeSlot) {
    case 'FM':
      return { start: { hour: 9, minute: 0 }, end: { hour: 12, minute: 0 } };
    case 'EM':
      return { start: { hour: 13, minute: 0 }, end: { hour: 16, minute: 0 } };
    case 'kväll':
      return { start: { hour: 17, minute: 0 }, end: { hour: 20, minute: 0 } };
    default:
      return { start: { hour: 0, minute: 0 }, end: { hour: 23, minute: 59 } };
  }
};

export const getBookingDateAt = (
  dateStr: string,
  timeSlot: 'FM' | 'EM' | 'kväll',
  which: 'start' | 'end'
): Date => {
  const base = parseLocalDateString(dateStr);
  const { start, end } = getTimeWindowForTimeSlot(timeSlot);
  const target = which === 'start' ? start : end;
  const withTime = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    target.hour,
    target.minute,
    0,
    0
  );
  return withTime;
};

// Seed three demo bookings: one past, one within <48h, and one a week ahead
export const seedDemoBookings = (): void => {
  try {
    const now = new Date();
    const pastDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const soonDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const weekDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);

    const booking1 = createBooking({
      date: formatDateLocal(pastDate),
      timeSlot: 'FM',
      packageType: 'varm',
      customerName: 'Demo Användare 1',
      customerEmail: 'demo1@example.com',
      customerPhone: '0700000001',
      paymentMethod: 'creditcard',
    });

    const booking2 = createBooking({
      date: formatDateLocal(soonDate),
      timeSlot: 'EM',
      packageType: 'kall',
      customerName: 'Demo Användare 2',
      customerEmail: 'demo2@example.com',
      customerPhone: '0700000002',
      paymentMethod: 'onsite',
    });

    const booking3 = createBooking({
      date: formatDateLocal(weekDate),
      timeSlot: 'kväll',
      packageType: 'varm',
      customerName: 'Demo Användare 3',
      customerEmail: 'demo3@example.com',
      customerPhone: '0700000003',
      paymentMethod: 'creditcard',
    });

    // Save while ignoring duplicates
    saveBooking(booking1);
    saveBooking(booking2);
    saveBooking(booking3);
  } catch {
    // no-op for seeding
  }
};
