import React, { useState } from 'react';
import { createBooking, saveBooking, getBookingDateAt } from '../services/bookingService';
import { formatDateLocal } from '../utils/dateUtils';
import { spaPackages } from '../data/spaData';
import { formatPriceWithMoms, calculateMomsAmount } from '../utils/priceUtils';
import Notification from './Notification';
import { sv } from '../i18n/sv';
import Icon from './Icon';
import './BookingForm.css';

interface BookingFormProps {
    selectedDate: Date;
    selectedTimeSlot: 'FM' | 'EM' | 'kväll';
    selectedPackage: 'varm' | 'kall';
    onBookingComplete: () => void;
    onCancel: () => void;
}

type PaymentMethod = 'onsite' | 'creditcard';

const BookingForm: React.FC<BookingFormProps> = ({
    selectedDate,
    selectedTimeSlot,
    selectedPackage,
    onBookingComplete,
    onCancel
}) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        personalNumber: '',
        cardNumber: '',
        cardHolder: '',
        expiryDate: '',
        cvv: ''
    });
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('onsite');
    const [notification, setNotification] = useState<{
        message: string;
        type: 'success' | 'error' | 'info';
        isVisible: boolean;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });

    const packageInfo = spaPackages.find(pkg => pkg.type === selectedPackage);

    const getTimeSlotLabel = (timeSlot: 'FM' | 'EM' | 'kväll') => {
        switch (timeSlot) {
            case 'FM': return 'Förmiddag (09:00-12:00)';
            case 'EM': return 'Eftermiddag (13:00-16:00)';
            case 'kväll': return 'Kväll (17:00-20:00)';
            default: return timeSlot;
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePaymentMethodChange = (method: PaymentMethod) => {
        setPaymentMethod(method);
    };

    const validateForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[+]?[0-9\s\-()]{8,}$/;
        const personalNumberRegex = /^\d{10,12}$/;
        const cardNumberRegex = /^\d{16}$/;
        const cvvRegex = /^\d{3,4}$/;

        if (!formData.name.trim()) {
            showNotification(sv.errors.namnKrav, 'error');
            return false;
        }

        if (!emailRegex.test(formData.email)) {
            showNotification(sv.errors.epostOgiltig, 'error');
            return false;
        }

        if (!phoneRegex.test(formData.phone)) {
            showNotification(sv.errors.telefonOgiltig, 'error');
            return false;
        }

        if (paymentMethod === 'onsite') {
            if (!personalNumberRegex.test(formData.personalNumber)) {
                showNotification(sv.errors.personnummerOgiltigt, 'error');
                return false;
            }
        }

        if (paymentMethod === 'creditcard') {
            if (!cardNumberRegex.test(formData.cardNumber)) {
                showNotification(sv.errors.kortnummerOgiltigt, 'error');
                return false;
            }

            if (!formData.cardHolder.trim()) {
                showNotification(sv.errors.kortinnehavareKrav, 'error');
                return false;
            }

            if (!formData.expiryDate) {
                showNotification(sv.errors.utgångsdatumKrav, 'error');
                return false;
            }

            if (!cvvRegex.test(formData.cvv)) {
                showNotification(sv.errors.cvvOgiltigt, 'error');
                return false;
            }
        }

        return true;
    };

    const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
        setNotification({
            message,
            type,
            isVisible: true
        });
    };

    const hideNotification = () => {
        setNotification(prev => ({
            ...prev,
            isVisible: false
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        // Förhindra bokning om tidsluckan redan har börjat (förbi)
        const dateStr = formatDateLocal(selectedDate);
        const slotStart = getBookingDateAt(dateStr, selectedTimeSlot!, 'start');
        if (new Date() >= slotStart) {
            showNotification(sv.errors.tidFörbi, 'error');
            return;
        }

        const booking = createBooking({
            date: dateStr,
            timeSlot: selectedTimeSlot!,
            packageType: selectedPackage!,
            customerName: formData.name,
            customerEmail: formData.email,
            customerPhone: formData.phone
        });

        const success = saveBooking(booking);

        if (success) {
            showNotification('Bokning bekräftad! Tack för din bokning.', 'success');

            // Wait for notification to be visible before redirecting
            setTimeout(() => {
                onBookingComplete();
            }, 2000);
        } else {
            showNotification(sv.errors.redanBokad, 'error');
        }
    };

    const handleCancel = () => {
        setFormData({
            name: '',
            email: '',
            phone: '',
            personalNumber: '',
            cardNumber: '',
            cardHolder: '',
            expiryDate: '',
            cvv: ''
        });
        onCancel();
    };

    return (
        <div className="booking-form-page">
            <div className="main-layout">
                <div className="main-content">
                    <div className="booking-form">
                        <div className="form-header">
                            <h2>{sv.form.slutför}</h2>
                            <p>{sv.form.fyllUppgifter}</p>
                        </div>

                        <form onSubmit={handleSubmit} className="customer-form">
                            <div className="form-section">
                                <h3>{sv.form.kontaktuppgifter}</h3>
                                <div className="form-group">
                                    <label htmlFor="name">{sv.form.namn}</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        placeholder="Ange ditt fullständiga namn"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="email">{sv.form.epost}</label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="namn@exempel.se"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="phone">{sv.form.telefon}</label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        placeholder="070-123 45 67"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-section">
                                <h3>{sv.form.betalningsmetod}</h3>
                                <div className="payment-methods">
                                    <div className="payment-option">
                                        <input
                                            type="radio"
                                            id="onsite"
                                            name="paymentMethod"
                                            value="onsite"
                                            checked={paymentMethod === 'onsite'}
                                            onChange={() => handlePaymentMethodChange('onsite')}
                                        />
                                        <div className="payment-option-content">
                                            <Icon name="cash" size={24} className="payment-icon" />
                                            <label htmlFor="onsite">{sv.form.betalningPlats}</label>
                                        </div>
                                    </div>
                                    <div className="payment-option">
                                        <input
                                            type="radio"
                                            id="creditcard"
                                            name="paymentMethod"
                                            value="creditcard"
                                            checked={paymentMethod === 'creditcard'}
                                            onChange={() => handlePaymentMethodChange('creditcard')}
                                        />
                                        <div className="payment-option-content">
                                            <Icon name="credit-card" size={24} className="payment-icon" />
                                            <label htmlFor="creditcard">{sv.form.kreditkort}</label>
                                        </div>
                                    </div>
                                </div>

                                {paymentMethod === 'onsite' && (
                                    <div className="form-group">
                                        <label htmlFor="personalNumber">{sv.form.personnummer}</label>
                                        <input
                                            type="text"
                                            id="personalNumber"
                                            name="personalNumber"
                                            value={formData.personalNumber}
                                            onChange={handleInputChange}
                                            placeholder="ÅÅÅÅMMDD-XXXX"
                                            required
                                        />
                                    </div>
                                )}

                                {paymentMethod === 'creditcard' && (
                                    <div className="credit-card-fields">
                                        <div className="form-group">
                                            <label htmlFor="cardNumber">{sv.form.kortnummer}</label>
                                            <input
                                                type="text"
                                                id="cardNumber"
                                                name="cardNumber"
                                                value={formData.cardNumber}
                                                onChange={handleInputChange}
                                                placeholder="1234 5678 9012 3456"
                                                maxLength={16}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="cardHolder">{sv.form.kortinnehavare}</label>
                                            <input
                                                type="text"
                                                id="cardHolder"
                                                name="cardHolder"
                                                value={formData.cardHolder}
                                                onChange={handleInputChange}
                                                placeholder="NAMN EFTERNAMN"
                                                required
                                            />
                                        </div>
                                        <div className="card-details">
                                            <div className="form-group">
                                                <label htmlFor="expiryDate">{sv.form.utgångsdatum}</label>
                                                <input
                                                    type="text"
                                                    id="expiryDate"
                                                    name="expiryDate"
                                                    value={formData.expiryDate}
                                                    onChange={handleInputChange}
                                                    placeholder="MM/ÅÅ"
                                                    maxLength={5}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="cvv">{sv.form.cvv}</label>
                                                <input
                                                    type="text"
                                                    id="cvv"
                                                    name="cvv"
                                                    value={formData.cvv}
                                                    onChange={handleInputChange}
                                                    placeholder="123"
                                                    maxLength={4}
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="form-actions">
                                <button type="button" onClick={handleCancel} className="btn btn-secondary">Avbryt</button>
                                <button type="submit" className="btn btn-primary">{sv.form.bekräfta}</button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="sidebar">
                    <div className="booking-summary">
                        <h3>Bokningsdetaljer</h3>
                        <div className="summary-details">
                            <div className="summary-item">
                                <span className="label">{sv.form.datum}</span>
                                <span className="value">{selectedDate.toLocaleDateString('sv-SE')}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">{sv.form.tid}</span>
                                <span className="value">{getTimeSlotLabel(selectedTimeSlot)}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">{sv.form.paket}</span>
                                <span className="value">{packageInfo?.name}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">{sv.form.moms}</span>
                                <span className="value">{formatPriceWithMoms(calculateMomsAmount(packageInfo?.price || 0))}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">{sv.form.prisInklMoms}</span>
                                <span className="value">{formatPriceWithMoms(packageInfo?.price || 0)}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">{sv.form.betalningsmetod}:</span>
                                <span className="value">
                                    {paymentMethod === 'onsite' ? 'Betalning på plats' : 'Kreditkort'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Notification
                message={notification.message}
                type={notification.type}
                isVisible={notification.isVisible}
                onClose={hideNotification}
            />
        </div>
    );
};

export default BookingForm;
