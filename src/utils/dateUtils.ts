// Utility functions for safe local date handling (avoid UTC shifts)

/**
 * Formats a Date into YYYY-MM-DD using local timezone values.
 */
export function formatDateLocal(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a Date at local midnight.
 */
export function parseLocalDateString(dateStr: string): Date {
    const [yearStr, monthStr, dayStr] = dateStr.split('-');
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1; // zero-based
    const day = Number(dayStr);
    return new Date(year, monthIndex, day);
}


