import { Booking, DayAvailability, SwedishHoliday } from '../types';
import { parseLocalDateString } from '../utils/dateUtils';

const BOOKINGS_STORAGE_KEY = 'spa_bookings';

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
        // Enforce business rule: A single package can be booked only once per time slot per day
        const duplicate = bookings.some(b =>
            b.date === booking.date &&
            b.timeSlot === booking.timeSlot &&
            b.packageType === booking.packageType
        );
        if (duplicate) {
            console.warn('Duplicate booking prevented for same date/timeSlot/packageType', booking);
            return false;
        }
        bookings.push(booking);
        localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
        return true;
    } catch (error) {
        console.error('Error saving booking:', error);
        return false;
    }
};

export const deleteBooking = (bookingId: string): boolean => {
    try {
        const bookings = getBookings();
        const filteredBookings = bookings.filter(b => b.id !== bookingId);
        localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(filteredBookings));
        return true;
    } catch (error) {
        console.error('Error deleting booking:', error);
        return false;
    }
};

export const getDayAvailability = (dateStr: string, holidays: SwedishHoliday[]): DayAvailability => {
    const date = parseLocalDateString(dateStr);
    const dayOfWeek = date.getDay();
    const isMondayDay = dayOfWeek === 1;
    const isWeekendDay = dayOfWeek === 0 || dayOfWeek === 6; // Sunday(0) or Saturday(6)

    // Official holiday (exclude regular Sundays from being marked red)
    // api.dryg.net marks Sundays as 'röd dag' too. We only want true holidays ("helgdag" not equal to 'söndag').
    const matchedHoliday = holidays && holidays.length > 0
        ? holidays.find(h => h.datum === dateStr)
        : undefined;
    const isOfficialHolidayDay = !!matchedHoliday
        && matchedHoliday['röd dag'] === 'Ja'
        && !!matchedHoliday.helgdag
        && matchedHoliday.helgdag.toLowerCase() !== 'söndag';

    const dayBookings = getBookings().filter(b => b.date === dateStr);

    const timeSlots = {
        FM: {
            varm: !dayBookings.some(b => b.timeSlot === 'FM' && b.packageType === 'varm'),
            kall: !dayBookings.some(b => b.timeSlot === 'FM' && b.packageType === 'kall')
        },
        EM: {
            varm: !dayBookings.some(b => b.timeSlot === 'EM' && b.packageType === 'varm'),
            kall: !dayBookings.some(b => b.timeSlot === 'EM' && b.packageType === 'kall')
        },
        kväll: {
            varm: !dayBookings.some(b => b.timeSlot === 'kväll' && b.packageType === 'varm'),
            kall: !dayBookings.some(b => b.timeSlot === 'kväll' && b.packageType === 'kall')
        }
    };

    const result = {
        // Open on weekends unless it's an official holiday
        isOpen: !isMondayDay && !isOfficialHolidayDay,
        isMonday: isMondayDay,
        isWeekend: isWeekendDay,
        isHoliday: isOfficialHolidayDay,
        timeSlots
    };

    console.log('getDayAvailability:', {
        dateStr,
        date: date.toISOString(),
        dayOfWeek: date.getDay(),
        dayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
        isMondayDay,
        isHolidayDay: isOfficialHolidayDay,
        holidaysCount: holidays?.length || 0,
        matchingHoliday: matchedHoliday,
        result
    });

    return result;
};

export const isTimeSlotAvailable = (dateStr: string, timeSlot: 'FM' | 'EM' | 'kväll', packageType: 'varm' | 'kall', holidays: SwedishHoliday[]): boolean => {
    const availability = getDayAvailability(dateStr, holidays);
    return availability.isOpen && availability.timeSlots[timeSlot][packageType];
};

export const createBooking = (bookingData: Omit<Booking, 'id' | 'createdAt'>): Booking => {
    const booking: Booking = {
        ...bookingData,
        id: generateBookingId(),
        createdAt: new Date().toISOString()
    };
    return booking;
};

export const canCancelBooking = (booking: Booking): boolean => {
    const bookingDate = parseLocalDateString(booking.date);
    const now = new Date();
    const timeDiff = bookingDate.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    return hoursDiff >= 48;
};

const generateBookingId = (): string => {
    return 'booking_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};
