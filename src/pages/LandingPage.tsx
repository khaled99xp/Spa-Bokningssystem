import React from 'react';
import { sv } from '../i18n/sv';

interface LandingPageProps {
    selectedDate: Date;
    isCalendarOpen: boolean;
    currentMonth: number;
    currentYear: number;
    onOpenCalendar: () => void;
    onCloseCalendar: () => void;
    onPrevMonth: () => void;
    onNextMonth: () => void;
    getMonthName: (month: number) => string;
    generateCalendarDays: () => React.ReactNode[];
    onGoToBookingSelection: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({
    selectedDate,
    isCalendarOpen,
    currentMonth,
    currentYear,
    onOpenCalendar,
    onCloseCalendar,
    onPrevMonth,
    onNextMonth,
    getMonthName,
    generateCalendarDays,
    onGoToBookingSelection
}) => {
    return (
        <div className="landing-page">
            <div className="landing-hero">
                <div className="hero-content">
                    <h1>{sv.landing.titel}</h1>
                    <p>{sv.landing.undertitel}</p>

                    <div className="booking-form">
                        <div className="date-input-group">
                            <label htmlFor="booking-date">{sv.landing.väljDatum}</label>
                            <input
                                type="text"
                                id="booking-date"
                                value={selectedDate.toLocaleDateString('sv-SE', { year: 'numeric', month: 'long', day: 'numeric' })}
                                readOnly
                                onClick={onOpenCalendar}
                                className="date-input"
                            />
                        </div>

                        {isCalendarOpen && (
                            <div className="calendar-overlay">
                                <div className="calendar-modal">
                                    <div className="calendar-full">
                                        <div className="calendar-header">
                                            <h3>{sv.landing.väljDatumHeader}</h3>
                                            <button onClick={onCloseCalendar} className="close-calendar-btn">✕</button>
                                        </div>
                                        <div className="calendar-content">
                                            <div className="calendar-navigation">
                                                <button onClick={onPrevMonth} className="month-nav-btn">←</button>
                                                <span className="current-month-year">{getMonthName(currentMonth)} {currentYear}</span>
                                                <button onClick={onNextMonth} className="month-nav-btn">→</button>
                                            </div>
                                            <div className="calendar-weekdays">
                                                <div className="weekday">{sv.calendar.mån}</div>
                                                <div className="weekday">{sv.calendar.tis}</div>
                                                <div className="weekday">{sv.calendar.ons}</div>
                                                <div className="weekday">{sv.calendar.tor}</div>
                                                <div className="weekday">{sv.calendar.fre}</div>
                                                <div className="weekday">{sv.calendar.lör}</div>
                                                <div className="weekday">{sv.calendar.sön}</div>
                                            </div>
                                            <div className="calendar-grid">
                                                {generateCalendarDays()}
                                            </div>
                                            <button onClick={onCloseCalendar} className="btn btn-primary">{sv.common.klar}</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <button onClick={onGoToBookingSelection} className="btn btn-primary boka-btn">{sv.common.boka}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;


