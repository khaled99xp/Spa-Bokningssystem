import React, { useState, useEffect } from 'react';
import { DayAvailability, SpaPackage } from '../types';
import { TIME_SLOTS, TIME_SLOT_LABELS } from '../constants';
import { spaPackages } from '../data/spaData';
import { getDayAvailability, getBookingDateAt } from '../services/bookingService';
import { formatDateLocal } from '../utils/dateUtils';
import { formatPriceWithMoms } from '../utils/priceUtils';
import Icon from './Icon';
import { sv } from '../i18n/sv';
import './TimeSlotSelector.css';

interface TimeSlotSelectorProps {
    selectedDate: Date | null;
    holidays: any[];
    onSelectionChange: (timeSlot: 'FM' | 'EM' | 'kväll' | null, packageType: 'varm' | 'kall' | null) => void;
    onBookingClick: () => void;
}

const TimeSlotSelector: React.FC<TimeSlotSelectorProps> = ({
    selectedDate,
    holidays,
    onSelectionChange,
    onBookingClick
}) => {
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<'FM' | 'EM' | 'kväll' | null>(null);
    const [selectedPackage, setSelectedPackage] = useState<'varm' | 'kall' | null>(null);
    const [availability, setAvailability] = useState<DayAvailability | null>(null);

    useEffect(() => {
        if (selectedDate) {
            const dateStr = formatDateLocal(selectedDate);
            const dayAvailability = getDayAvailability(dateStr, holidays);
            // debug: availability
            setAvailability(dayAvailability);
        } else {
            setAvailability(null);
        }
        setSelectedTimeSlot(null);
        setSelectedPackage(null);
    }, [selectedDate, holidays]);

    const handleSelection = (timeSlot: 'FM' | 'EM' | 'kväll', packageType: 'varm' | 'kall') => {
        setSelectedTimeSlot(timeSlot);
        setSelectedPackage(packageType);
        onSelectionChange(timeSlot, packageType);
    };

    // Vi har tagit bort all logik som förhindrar tidig blockering baserat på klientidentitet

    const getTimeSlotLabel = (timeSlot: 'FM' | 'EM' | 'kväll') => TIME_SLOT_LABELS[timeSlot];

    const getPackageInfo = (packageType: 'varm' | 'kall'): SpaPackage | null => {
        return spaPackages.find(pkg => pkg.type === packageType) || null;
    };

    // Markera tidsluckan som "förbi" så snart aktuell tid når dess start
    const isExpired = (timeSlot: 'FM' | 'EM' | 'kväll'): boolean => {
        if (!selectedDate) return false;
        const dateStr = formatDateLocal(selectedDate);
        const slotStart = getBookingDateAt(dateStr, timeSlot, 'start');
        const now = new Date();
        return now >= slotStart;
    };

    if (!selectedDate) {
        return (
            <div className="time-slot-selector">
                <div className="no-date-selected">
                    <p>Välj ett datum i kalendern för att se tillgängliga tider</p>
                </div>
            </div>
        );
    }

    if (!availability || !availability.isOpen) {
        return (
            <div className="time-slot-selector">
                <div className="spa-closed">
                    <h3>Spa är stängt denna dag</h3>
                    {availability?.isMonday && <p>Måndagar är spa-anläggningen stängd</p>}
                    {availability?.isHoliday && <p>Detta är en svensk helgdag</p>}
                </div>
            </div>
        );
    }

    // debug: selected date

    return (
        <div className="time-slot-selector">
            <div className="selector-header">
                <h3>{sv.labels.väljSpaPaket}</h3>
                <p className="search-summary">
                    {sv.common.valdDatum}: {selectedDate.toLocaleDateString('sv-SE', {
                        day: 'numeric',
                        month: 'short',
                        weekday: 'long'
                    })}
                </p>
            </div>

            <div className="time-slots-section">
                <h4>{sv.labels.tillgängligaPaket}</h4>
                <div className="time-slots-grid">
                    {(TIME_SLOTS as readonly ('FM' | 'EM' | 'kväll')[]).map((timeSlot) => {
                        return (
                            <div key={timeSlot} className="time-slot-group">
                                <h5>
                                    <Icon name="clock" size={16} className="time-slot-icon" />
                                    {getTimeSlotLabel(timeSlot)}
                                </h5>
                                <div className="package-options">
                                    {(['varm', 'kall'] as const).map((packageType) => {
                                        const isGloballyAvailable = availability.timeSlots[timeSlot][packageType];
                                        const expired = isExpired(timeSlot);
                                        const isAvailable = availability.isOpen && isGloballyAvailable && !expired;
                                        const packageInfo = getPackageInfo(packageType);
                                        const isSelected = selectedTimeSlot === timeSlot && selectedPackage === packageType;

                                        if (!packageInfo) {
                                            return null; // Skip rendering if package info is not found
                                        }

                                        return (
                                            <div key={`${timeSlot}-${packageType}`} className="package-container">
                                                <button
                                                    className={`package-option ${isAvailable ? 'available' : 'unavailable'} ${isSelected ? 'selected' : ''}`}
                                                    onClick={() => {
                                                        if (isAvailable) {
                                                            handleSelection(timeSlot, packageType);
                                                        }
                                                    }}
                                                    disabled={!isAvailable}
                                                >
                                                    <div className="package-header">
                                                        <span className="package-name">{packageInfo.name}</span>
                                                        <span className="package-price">{formatPriceWithMoms(packageInfo.price)}</span>
                                                    </div>
                                                    <div className="package-details">
                                                        <span className="package-duration">{packageInfo.duration} min</span>
                                                        <span className="package-type">{packageType}</span>
                                                    </div>
                                                    {!isAvailable && (
                                                        <div className="unavailable-overlay">
                                                            <span>{expired ? 'Förbi' : 'Bokad'}</span>
                                                        </div>
                                                    )}
                                                </button>

                                                {/* details flyout removed from here to keep paket tiles fixed */}
                                            </div>
                                        );
                                    })}
                                </div>
                                {selectedTimeSlot === timeSlot && selectedPackage && (
                                    <div className="time-slot-details">
                                        <div className="details-content">
                                            <div className="price-summary">
                                                <span className="price-label">{sv.labels.dagensPris}</span>
                                                <span className="price-value">{formatPriceWithMoms(getPackageInfo(selectedPackage)!.price)} {sv.labels.för2Vuxna}</span>
                                            </div>
                                        </div>
                                        <div className="conditions">
                                            <span className="condition-text">{sv.labels.friAvbokningFramTill} {new Date(selectedDate.getTime() - 24 * 60 * 60 * 1000).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}</span>
                                        </div>
                                        <button onClick={onBookingClick} className="boka-details-btn">{sv.common.boka}</button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default TimeSlotSelector;
