import React, { useState, useEffect } from 'react';
import { getBookings, deleteBooking, canCancelBooking, getBookingDateAt } from '../services/bookingService';
import { parseLocalDateString } from '../utils/dateUtils';
import { spaPackages } from '../data/spaData';
import { formatPriceWithMoms } from '../utils/priceUtils';
import Notification from './Notification';
import { sv } from '../i18n/sv';
import './BookingList.css';

const BookingList: React.FC = () => {
    const [bookings, setBookings] = useState<any[]>([]);
    const [notification, setNotification] = useState<{
        message: string;
        type: 'success' | 'error' | 'info' | 'confirm';
        isVisible: boolean;
        onConfirm?: () => void;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });

    useEffect(() => {
        loadBookings();
    }, []);

    const loadBookings = () => {
        const allBookings = getBookings();
        setBookings(allBookings);
    };

    const getTimeSlotLabel = (timeSlot: 'FM' | 'EM' | 'kväll') => {
        switch (timeSlot) {
            case 'FM': return 'Förmiddag (09:00-12:00)';
            case 'EM': return 'Eftermiddag (13:00-16:00)';
            case 'kväll': return 'Kväll (17:00-20:00)';
            default: return timeSlot;
        }
    };

    const getPackageInfo = (packageType: 'varm' | 'kall') => {
        return spaPackages.find(pkg => pkg.type === packageType);
    };

    const showNotification = (message: string, type: 'success' | 'error' | 'info' | 'confirm', onConfirm?: () => void) => {
        setNotification({
            message,
            type,
            isVisible: true,
            onConfirm
        });
    };

    const hideNotification = () => {
        setNotification(prev => ({
            ...prev,
            isVisible: false
        }));
    };

    const handleCancelBooking = (booking: any) => {
        showNotification(
            'Är du säker på att du vill avbryta denna bokning?',
            'confirm',
            () => {
                const success = deleteBooking(booking.id);
                if (success) {
                    loadBookings();
                    showNotification('Bokningen har avbrutits', 'success');
                } else {
                    showNotification('Ett fel uppstod vid avbrytning av bokningen', 'error');
                }
            }
        );
    };

    const formatDate = (dateStr: string) => {
        return parseLocalDateString(dateStr).toLocaleDateString('sv-SE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
    };

    if (bookings.length === 0) {
        return (
            <div className="booking-list-container">
                <div className="empty-state">
                    <div className="empty-icon">📋</div>
                    <h2>Inga bokningar ännu</h2>
                    <p>Du har inga aktiva bokningar. Boka din första spa-upplevelse nu!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="booking-list-container">
            <div className="booking-list-header">
                <h2>{sv.bookings.listaTitel}</h2>
                <p>Du har {bookings.length} bokning{bookings.length !== 1 ? 'ar' : ''}</p>
            </div>

            <div className="bookings-grid">
                {bookings.map((booking) => {
                    const packageInfo = getPackageInfo(booking.packageType);
                    const canCancel = canCancelBooking(booking);

                    // Compute precise status buckets: past vs locked (<48h) vs active
                    const now = new Date();
                    const slotEnd = getBookingDateAt(booking.date, booking.timeSlot as 'FM' | 'EM' | 'kväll', 'end');
                    const isPast = now > slotEnd; // Betraktas som förbi först efter att tidsluckan är helt slut
                    const isLocked = !isPast && !canCancel; // Framtida men mindre än 48 timmar till start

                    const statusText = canCancel ? sv.bookings.avbokningsbar : (isLocked ? sv.bookings.kanEjAvbokas : sv.bookings.förbi);

                    return (
                        <div key={booking.id} className="booking-card">
                            <div className="booking-header">
                                <div className="booking-date">
                                    <span className="date-icon">📅</span>
                                    <span className="date-text">{formatDate(booking.date)}</span>
                                </div>
                                <div className="booking-status">
                                    {statusText && (
                                        <span className={`status-badge ${canCancel ? 'active' : isLocked ? 'locked' : 'past'}`}>
                                            {statusText}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="booking-details">
                                <div className="detail-row">
                                    <span className="detail-label">Tid:</span>
                                    <span className="detail-value">{getTimeSlotLabel(booking.timeSlot)}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Paket:</span>
                                    <span className="detail-value">{packageInfo?.name}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Pris:</span>
                                    <span className="detail-value price">{formatPriceWithMoms(packageInfo?.price || 0)}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Kund:</span>
                                    <span className="detail-value">{booking.customerName}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">E-post:</span>
                                    <span className="detail-value">{booking.customerEmail}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Telefon:</span>
                                    <span className="detail-value">{booking.customerPhone}</span>
                                </div>
                            </div>

                            {canCancel && (
                                <div className="booking-actions">
                                    <button
                                        onClick={() => handleCancelBooking(booking)}
                                        className="cancel-btn"
                                    >
                                        {sv.bookings.avbryt}
                                    </button>
                                    <div className="cancellation-notice">
                                        {sv.bookings.regler48h}
                                    </div>
                                </div>
                            )}

                            {!canCancel && isLocked && (
                                <div className="locked-booking-notice">
                                    {sv.bookings.låstMindre48}
                                </div>
                            )}

                            {/* För bokningar som är förbi visar vi en neutral markering */}
                            {!canCancel && !isLocked && (
                                <div className="past-booking-notice">
                                    {sv.bookings.förbi}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <Notification
                message={notification.message}
                type={notification.type}
                isVisible={notification.isVisible}
                onClose={hideNotification}
                onConfirm={notification.onConfirm}
            />
        </div>
    );
};

export default BookingList;
