import React, { useState, useEffect } from 'react';
import { DayAvailability, SpaPackage } from '../types';
import { spaPackages } from '../data/spaData';
import { getDayAvailability } from '../services/bookingService';
import { formatDateLocal } from '../utils/dateUtils';
import { formatPriceWithMoms } from '../utils/priceUtils';
import Icon from './Icon';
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
            console.log('Date:', dateStr, 'Availability:', dayAvailability);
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

    const isTimeSlotAvailable = (timeSlot: 'FM' | 'EM' | 'kväll', packageType: 'varm' | 'kall') => {
        if (!availability || !availability.isOpen) return false;
        // إذا كان أحد الباقتين محجوزًا من نفس العميل لنفس الفترة، نعطّل الباقة الأخرى مبكرًا
        try {
            const clientId = localStorage.getItem('spa_client_id');
            if (clientId) {
                const raw = localStorage.getItem('spa_bookings');
                const bookings = raw ? JSON.parse(raw) : [];
                const alreadyBookedThisSlotByClient = bookings.some((b: any) => b.date === formatDateLocal(selectedDate!) && b.timeSlot === timeSlot && b.clientId === clientId);
                if (alreadyBookedThisSlotByClient) {
                    return false;
                }
            }
        } catch { }
        return availability.timeSlots[timeSlot][packageType];
    };

    const getTimeSlotLabel = (timeSlot: 'FM' | 'EM' | 'kväll') => {
        switch (timeSlot) {
            case 'FM': return 'Förmiddag (09:00-12:00)';
            case 'EM': return 'Eftermiddag (13:00-16:00)';
            case 'kväll': return 'Kväll (17:00-20:00)';
            default: return timeSlot;
        }
    };

    const getPackageInfo = (packageType: 'varm' | 'kall'): SpaPackage | null => {
        return spaPackages.find(pkg => pkg.type === packageType) || null;
    };

    // لم نعد نحظر مبكرًا بناءً على حجز سابق لنفس الفترة
    const clientHasBookingForSlot = (_timeSlot: 'FM' | 'EM' | 'kväll'): boolean => false;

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

    // Debug log
    console.log('TimeSlotSelector received date:', selectedDate.toISOString(), selectedDate.toLocaleDateString('sv-SE'));

    return (
        <div className="time-slot-selector">
            <div className="selector-header">
                <h3>Välj ett spa-paket</h3>
                <p className="search-summary">
                    Du har valt {selectedDate.toLocaleDateString('sv-SE', {
                        day: 'numeric',
                        month: 'short',
                        weekday: 'long'
                    })}
                </p>
            </div>

            <div className="time-slots-section">
                <h4>Tillgängliga paket:</h4>
                <div className="time-slots-grid">
                    {(['FM', 'EM', 'kväll'] as const).map((timeSlot) => {
                        const blockedByClient = clientHasBookingForSlot(timeSlot);
                        return (
                            <div key={timeSlot} className="time-slot-group">
                                <h5>
                                    <Icon name="clock" size={16} className="time-slot-icon" />
                                    {getTimeSlotLabel(timeSlot)}
                                </h5>
                                <div className="package-options">
                                    {(['varm', 'kall'] as const).map((packageType) => {
                                        const isGloballyAvailable = availability.timeSlots[timeSlot][packageType];
                                        const isAvailable = availability.isOpen && isGloballyAvailable;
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
                                                            <span>Bokad</span>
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
                                                <span className="price-label">Dagens pris:</span>
                                                <span className="price-value">{formatPriceWithMoms(getPackageInfo(selectedPackage)!.price)} för 2 vuxna</span>
                                            </div>
                                        </div>
                                        <div className="conditions">
                                            <span className="condition-text">Fri avbokning fram till {new Date(selectedDate.getTime() - 24 * 60 * 60 * 1000).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}</span>
                                        </div>
                                        <button onClick={onBookingClick} className="boka-details-btn">Boka</button>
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
