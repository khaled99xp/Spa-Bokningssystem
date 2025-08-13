import { SwedishHoliday } from '../types';
import { formatDateLocal } from '../utils/dateUtils';

export const getSwedishHolidays = async (year: number): Promise<SwedishHoliday[]> => {
  try {
    const response = await fetch(`https://api.dryg.net/dagar/v2.1/${year}`);
    const data = await response.json();
    return data.dagar || [];
  } catch (error) {
    console.error('Error fetching Swedish holidays:', error);
    return [];
  }
};

export const getSwedishHolidaysForMonth = async (year: number, month: number): Promise<SwedishHoliday[]> => {
  try {
    const response = await fetch(`https://api.dryg.net/dagar/v2.1/${year}/${month.toString().padStart(2, '0')}`);
    const data = await response.json();
    return data.dagar || [];
  } catch (error) {
    console.error('Error fetching Swedish holidays for month:', error);
    return [];
  }
};

export const isHoliday = (date: Date, holidays: SwedishHoliday[]): boolean => {
  const dateStr = formatDateLocal(date);
  return holidays.some(holiday => holiday.datum === dateStr && holiday['röd dag'] === 'Ja');
};

export const isMonday = (date: Date): boolean => {
  return date.getDay() === 1; // Monday is 1
};

export const isSpaOpen = (date: Date, holidays: SwedishHoliday[]): boolean => {
  return !isMonday(date) && !isHoliday(date, holidays);
};

