import React, { useState, useEffect } from 'react';
import {
  getBookings,
  deleteBooking,
  canCancelBooking,
  getBookingDateAt,
} from '../services/bookingService';
import { parseLocalDateString } from '../utils/dateUtils';
import { spaPackages } from '../data/spaData';
import { formatPriceWithMoms } from '../utils/priceUtils';
import Notification from './Notification';
import { sv } from '../i18n/sv';
import styles from './BookingList.module.css';

interface BookingListProps {
  onStartBooking?: () => void;
}

const BookingList: React.FC<BookingListProps> = ({ onStartBooking }) => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'info' | 'confirm';
    isVisible: boolean;
    onConfirm?: () => void;
  }>({
    message: '',
    type: 'info',
    isVisible: false,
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
      case 'FM':
        return 'Förmiddag (09:00-12:00)';
      case 'EM':
        return 'Eftermiddag (13:00-16:00)';
      case 'kväll':
        return 'Kväll (17:00-20:00)';
      default:
        return timeSlot;
    }
  };

  const getPackageInfo = (packageType: 'varm' | 'kall') => {
    return spaPackages.find((pkg) => pkg.type === packageType);
  };

  const showNotification = (
    message: string,
    type: 'success' | 'error' | 'info' | 'confirm',
    onConfirm?: () => void
  ) => {
    setNotification({
      message,
      type,
      isVisible: true,
      onConfirm,
    });
  };

  const hideNotification = () => {
    setNotification((prev) => ({
      ...prev,
      isVisible: false,
    }));
  };

  const handleCancelBooking = (booking: any) => {
    showNotification('Är du säker på att du vill avbryta denna bokning?', 'confirm', () => {
      const success = deleteBooking(booking.id);
      if (success) {
        loadBookings();
        showNotification('Bokningen har avbrutits', 'success');
      } else {
        showNotification('Ett fel uppstod vid avbrytning av bokningen', 'error');
      }
    });
  };

  const formatDate = (dateStr: string) => {
    return parseLocalDateString(dateStr).toLocaleDateString('sv-SE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const handlePrint = (booking: any) => {
    const win = window.open('', '_blank');
    if (!win) return;
    const packageInfo = getPackageInfo(booking.packageType);
    const dateText = formatDate(booking.date);
    const timeText = getTimeSlotLabel(booking.timeSlot);
    const priceText = formatPriceWithMoms(packageInfo?.price || 0);
    const html = `
<!doctype html>
<html lang="sv">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Spa Haven – Bokningsbekräftelse</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: Inter, Arial, sans-serif; color: #111827; }
    .card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; }
    .header { text-align: center; margin-bottom: 16px; }
    .header h1 { font-size: 20px; margin: 0; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
    .row:last-child { border-bottom: 0; }
    .label { color: #6b7280; font-weight: 600; }
    .value { color: #111827; font-weight: 700; }
    .paid { color: #065f46; }
    .pending { color: #b45309; }
    .footer { margin-top: 16px; text-align: center; color: #6b7280; font-size: 12px; }
    .qr { margin-top: 12px; text-align: center; }
  </style>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>Bokningsbekräftelse – ${booking.bookingNumber}</h1>
    </div>
    <div class="row"><span class="label">Datum</span><span class="value">${dateText}</span></div>
    <div class="row"><span class="label">Tid</span><span class="value">${timeText}</span></div>
    <div class="row"><span class="label">Paket</span><span class="value">${packageInfo?.name ?? '-'}</span></div>
    <div class="row"><span class="label">Pris</span><span class="value">${priceText}</span></div>
    <div class="row"><span class="label">Bokningsnummer</span><span class="value">${booking.bookingNumber}</span></div>
    <div class="row"><span class="label">Betalsätt</span><span class="value">${booking.paymentMethod === 'creditcard' ? 'Kreditkort' : 'Betalning på plats'}</span></div>
    <div class="row"><span class="label">Betalningsstatus</span><span class="value ${booking.paymentMethod === 'creditcard' ? 'paid' : 'pending'}">${booking.paymentMethod === 'creditcard' ? 'Betald' : 'Väntar på betalning'}</span></div>
    <div class="row"><span class="label">Kund</span><span class="value">${booking.customerName}</span></div>
    <div class="row"><span class="label">E-post</span><span class="value">${booking.customerEmail}</span></div>
    <div class="row"><span class="label">Telefon</span><span class="value">${booking.customerPhone}</span></div>
    <div class="qr">
      <img alt="QR" src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(booking.bookingNumber)}" />
    </div>
    <div class="footer">Spa Haven • Öppet alla dagar förutom måndagar och helgdagar</div>
  </div>
  <script>window.onload = () => { window.print(); setTimeout(() => window.close(), 100); };</script>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  if (bookings.length === 0) {
    return (
      <div className={styles['booking-list-container']}>
        <div className={styles['empty-state']}>
          <div className={styles['empty-icon']}>📋</div>
          <h2>Din varukorg är tom</h2>
          <p>Du har inga bokningar i korgen ännu.</p>
          {onStartBooking && (
            <div style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={onStartBooking}>
                Boka nu
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles['booking-list-container']}>
      <div className={styles['booking-list-header']}>
        <h2>{sv.bookings.listaTitel}</h2>
        <p>
          Du har {bookings.length} bokning{bookings.length !== 1 ? 'ar' : ''}
        </p>
      </div>

      <div className={styles['bookings-grid']}>
        {bookings.map((booking) => {
          const packageInfo = getPackageInfo(booking.packageType);
          const canCancel = canCancelBooking(booking);

          // Compute precise status buckets: past vs locked (<48h) vs active
          const now = new Date();
          const slotEnd = getBookingDateAt(
            booking.date,
            booking.timeSlot as 'FM' | 'EM' | 'kväll',
            'end'
          );
          const isPast = now > slotEnd; // Betraktas som förbi först efter att tidsluckan är helt slut
          const isLocked = !isPast && !canCancel; // Framtida men mindre än 48 timmar till start

          const statusText = canCancel
            ? sv.bookings.avbokningsbar
            : isLocked
              ? sv.bookings.kanEjAvbokas
              : sv.bookings.förbi;

          return (
            <div key={booking.id} className={styles['booking-card']}>
              <div className={styles['booking-header']}>
                <div className={styles['booking-date']}>
                  <span className={styles['date-icon']}>📅</span>
                  <span className={styles['date-text']}>{formatDate(booking.date)}</span>
                </div>
                <div className={styles['booking-status']}>
                  {statusText && (
                    <span
                      className={`${styles['status-badge']} ${canCancel ? styles['active'] : isLocked ? styles['locked'] : styles['past']}`}
                    >
                      {statusText}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles['booking-details']}>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Bokningsnummer:</span>
                  <span className={styles['detail-value']}>{booking.bookingNumber}</span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Tid:</span>
                  <span className={styles['detail-value']}>
                    {getTimeSlotLabel(booking.timeSlot)}
                  </span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Paket:</span>
                  <span className={styles['detail-value']}>{packageInfo?.name}</span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Pris:</span>
                  <span className={`${styles['detail-value']} ${styles['price']}`}>
                    {formatPriceWithMoms(packageInfo?.price || 0)}
                  </span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Betalsätt:</span>
                  <span className={styles['detail-value']}>
                    {booking.paymentMethod === 'creditcard' ? 'Kreditkort' : 'Betalning på plats'}
                  </span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Status:</span>
                  <span
                    className={`${styles['detail-value']} ${booking.paymentMethod === 'creditcard' ? styles['paid'] : styles['pending']}`}
                  >
                    {booking.paymentMethod === 'creditcard' ? 'Betald' : 'Väntar på betalning'}
                  </span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Kund:</span>
                  <span className={styles['detail-value']}>{booking.customerName}</span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>E-post:</span>
                  <span className={styles['detail-value']}>{booking.customerEmail}</span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>Telefon:</span>
                  <span className={styles['detail-value']}>{booking.customerPhone}</span>
                </div>
                <div className={styles['detail-row']}>
                  <span className={styles['detail-label']}>QR:</span>
                  <span className={styles['detail-value']}>
                    <img
                      alt="QR"
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(booking.bookingNumber)}`}
                    />
                  </span>
                </div>
              </div>

              {
                <div className={styles['booking-actions']}>
                  {canCancel && (
                    <>
                      <button
                        onClick={() => handleCancelBooking(booking)}
                        className={styles['cancel-btn']}
                      >
                        {sv.bookings.avbryt}
                      </button>
                      <div className={styles['cancellation-notice']}>{sv.bookings.regler48h}</div>
                    </>
                  )}
                  <button onClick={() => handlePrint(booking)} className={styles['print-btn']}>
                    Skriv ut
                  </button>
                </div>
              }

              {!canCancel && isLocked && (
                <div className={styles['locked-booking-notice']}>{sv.bookings.låstMindre48}</div>
              )}

              {/* För bokningar som är förbi visar vi en neutral markering */}
              {!canCancel && !isLocked && (
                <div className={styles['past-booking-notice']}>{sv.bookings.förbi}</div>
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
