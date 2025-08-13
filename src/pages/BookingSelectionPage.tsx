import React from 'react';
import TimeSlotSelector from '../components/TimeSlotSelector';
import { sv } from '../i18n/sv';

interface BookingSelectionPageProps {
    selectedDate: Date;
    holidays: any[];
    isCalendarOpen: boolean;
    currentMonth: number;
    currentYear: number;
    onPrevMonth: () => void;
    onNextMonth: () => void;
    getMonthName: (month: number) => string;
    generateCalendarDays: () => React.ReactNode[];
    onChangeDate: () => void;
    onSelectionChange: (timeSlot: 'FM' | 'EM' | 'kväll' | null, packageType: 'varm' | 'kall' | null) => void;
    onGoToBooking: () => void;
}

const BookingSelectionPage: React.FC<BookingSelectionPageProps> = ({
    selectedDate,
    holidays,
    isCalendarOpen,
    currentMonth,
    currentYear,
    onPrevMonth,
    onNextMonth,
    getMonthName,
    generateCalendarDays,
    onChangeDate,
    onSelectionChange,
    onGoToBooking
}) => {
    return (
        <div className="booking-selection-page">
            <div className="main-layout">
                <div className="main-content">
                    <TimeSlotSelector
                        selectedDate={selectedDate}
                        holidays={holidays}
                        onSelectionChange={onSelectionChange}
                        onBookingClick={onGoToBooking}
                    />
                </div>

                <div className="sidebar">
                    {isCalendarOpen ? (
                        <div className="calendar-full">
                            <div className="calendar-header">
                                <h3>{sv.landing.väljDatumHeader}</h3>
                                <button onClick={onChangeDate} className="close-calendar-btn">✕</button>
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
                                <button onClick={onChangeDate} className="btn btn-primary">{sv.common.fortsätt}</button>
                            </div>
                        </div>
                    ) : (
                        <div className="booking-summary">
                            <h3>{sv.common.valdDatum}</h3>
                            <div className="summary-details">
                                <div className="date-info">
                                    <div className="date-item">
                                        <span className="date-label">{sv.form.datum}</span>
                                        <span className="date-value">
                                            {selectedDate.toLocaleDateString('sv-SE', { day: 'numeric', month: 'short', weekday: 'long' })}
                                        </span>
                                    </div>
                                </div>

                                <div className="booking-info">
                                    <div className="info-item">
                                        <span className="info-label">{sv.labels.typ}</span>
                                        <span className="info-value">{sv.labels.spaBehandling}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">{sv.form.tid}</span>
                                        <span className="info-value">{sv.labels.väljTidsperiod}</span>
                                    </div>
                                </div>

                                <button onClick={onChangeDate} className="btn btn-secondary change-search-btn">{sv.common.ändraDatum}</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookingSelectionPage;


