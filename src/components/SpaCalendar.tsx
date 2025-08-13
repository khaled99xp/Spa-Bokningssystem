import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { SwedishHoliday } from '../types';
import { getSwedishHolidays } from '../services/holidayService';
import { getDayAvailability } from '../services/bookingService';
import { formatDateLocal } from '../utils/dateUtils';
import './SpaCalendar.css';

interface SpaCalendarProps {
    onDateSelect: (date: Date) => void;
    selectedDate: Date | null;
    holidays?: SwedishHoliday[];
}

const SpaCalendar: React.FC<SpaCalendarProps> = ({ onDateSelect, selectedDate, holidays: externalHolidays = [] }) => {
    const [internalHolidays, setInternalHolidays] = useState<SwedishHoliday[]>([]);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(true);

    // Use external holidays if provided, otherwise load internally
    const holidays = externalHolidays.length > 0 ? externalHolidays : internalHolidays;

    useEffect(() => {
        if (externalHolidays.length === 0) {
            loadHolidays(currentYear);
        } else {
            setLoading(false);
        }
    }, [currentYear, externalHolidays]);

    const loadHolidays = async (year: number) => {
        setLoading(true);
        try {
            const yearHolidays = await getSwedishHolidays(year);
            setInternalHolidays(yearHolidays);
        } catch (error) {
            console.error('Fel vid laddning av helgdagar:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (value: any) => {
        if (value instanceof Date) {
            onDateSelect(value);
        }
    };

    const handleYearChange = (year: number) => {
        setCurrentYear(year);
    };

    const tileClassName = ({ date }: { date: Date }) => {
        const dateStr = formatDateLocal(date);
        const availability = getDayAvailability(dateStr, holidays);

        const classes = ['calendar-tile'];

        // Prioritize official holidays
        if (availability.isHoliday) {
            classes.push('holiday-closed');
        } else if (availability.isMonday) {
            classes.push('monday-closed');
        } else if (availability.isOpen) {
            classes.push('open-day');
        } else {
            classes.push('closed-day');
        }

        if (selectedDate && date.toDateString() === selectedDate.toDateString()) {
            classes.push('selected-date');
        }

        return classes.join(' ');
    };

    const tileContent = ({ date }: { date: Date }) => {
        const dateStr = formatDateLocal(date);
        const availability = getDayAvailability(dateStr, holidays);

        if (!availability.isOpen) {
            return <div className="tile-indicator closed">Stängd</div>;
        }

        // Count available slots (varm and kall for each time slot)
        let availableCount = 0;
        Object.values(availability.timeSlots).forEach(slot => {
            if (slot.varm) availableCount++;
            if (slot.kall) availableCount++;
        });

        // Total possible slots is 6 (3 time slots × 2 package types)
        const totalSlots = 6;
        const bookedSlots = totalSlots - availableCount;

        if (bookedSlots === totalSlots) {
            return <div className="tile-indicator full">Full</div>;
        } else if (bookedSlots > 0) {
            return <div className="tile-indicator limited">Begr</div>;
        }

        return <div className="tile-indicator available">Ledig</div>;
    };

    const tileDisabled = ({ date }: { date: Date }) => {
        const dateStr = formatDateLocal(date);
        const availability = getDayAvailability(dateStr, holidays);

        // Disable if spa is closed (Monday, weekend or holiday) or if all slots are booked
        if (!availability.isOpen) return true;

        // Check if all slots are booked
        let availableCount = 0;
        Object.values(availability.timeSlots).forEach(slot => {
            if (slot.varm) availableCount++;
            if (slot.kall) availableCount++;
        });

        return availableCount === 0; // Disable if no slots available
    };

    return (
        <div className="spa-calendar">
            <div className="calendar-header">
                <h2>Spa Bokningskalender</h2>
                <div className="calendar-controls">
                    <button
                        onClick={() => handleYearChange(currentYear - 1)}
                        className="year-nav-btn"
                    >
                        ← {currentYear - 1}
                    </button>
                    <span className="current-year">{currentYear}</span>
                    <button
                        onClick={() => handleYearChange(currentYear + 1)}
                        className="year-nav-btn"
                    >
                        {currentYear + 1} →
                    </button>
                </div>
            </div>

            {loading && <div className="loading">Laddar helgdagar...</div>}

            <Calendar
                onChange={handleDateChange}
                value={selectedDate}
                tileClassName={tileClassName}
                tileContent={tileContent}
                tileDisabled={tileDisabled}
                locale={'sv-SE'}
                calendarType={'iso8601'}
                minDate={new Date()}
                maxDate={new Date(currentYear, 11, 31)}
                className="spa-calendar-component"
            />

            <div className="calendar-legend">
                <div className="legend-item">
                    <div className="legend-color open-day"></div>
                    <span>Ledig</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color monday-closed"></div>
                    <span>Stängd</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color full-day"></div>
                    <span>Full</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color selected-date"></div>
                    <span>Vald</span>
                </div>
            </div>
        </div>
    );
};

export default SpaCalendar;
