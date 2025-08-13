import React, { useState } from 'react';
import { createBooking, saveBooking } from '../services/bookingService';
import { formatDateLocal } from '../utils/dateUtils';
import { spaPackages } from '../data/spaData';
import { formatPriceWithMoms, calculateMomsAmount } from '../utils/priceUtils';
import Notification from './Notification';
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
            showNotification('Vänligen ange ditt namn', 'error');
            return false;
        }

        if (!emailRegex.test(formData.email)) {
            showNotification('Vänligen ange en giltig e-postadress', 'error');
            return false;
        }

        if (!phoneRegex.test(formData.phone)) {
            showNotification('Vänligen ange ett giltigt telefonnummer', 'error');
            return false;
        }

        if (paymentMethod === 'onsite') {
            if (!personalNumberRegex.test(formData.personalNumber)) {
                showNotification('Vänligen ange ett giltigt personnummer (10-12 siffror)', 'error');
                return false;
            }
        }

        if (paymentMethod === 'creditcard') {
            if (!cardNumberRegex.test(formData.cardNumber)) {
                showNotification('Vänligen ange ett giltigt kortnummer (16 siffror)', 'error');
                return false;
            }

            if (!formData.cardHolder.trim()) {
                showNotification('Vänligen ange kortinnehavarens namn', 'error');
                return false;
            }

            if (!formData.expiryDate) {
                showNotification('Vänligen ange utgångsdatum', 'error');
                return false;
            }

            if (!cvvRegex.test(formData.cvv)) {
                showNotification('Vänligen ange ett giltigt CVV (3-4 siffror)', 'error');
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

        const booking = createBooking({
            date: formatDateLocal(selectedDate),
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
            showNotification('Tiden är redan bokad för detta paket. Välj en annan tid eller paket.', 'error');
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
                            <h2>Slutför din bokning</h2>
                            <p>Fyll i dina uppgifter för att bekräfta bokningen</p>
                        </div>

                        <form onSubmit={handleSubmit} className="customer-form">
                            <div className="form-section">
                                <h3>Kontaktuppgifter</h3>
                                <div className="form-group">
                                    <label htmlFor="name">Namn *</label>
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
                                    <label htmlFor="email">E-post *</label>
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
                                    <label htmlFor="phone">Telefon *</label>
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
                                <h3>Betalningsmetod</h3>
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
                                            <label htmlFor="onsite">Betalning på plats</label>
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
                                            <label htmlFor="creditcard">Kreditkort</label>
                                        </div>
                                    </div>
                                </div>

                                {paymentMethod === 'onsite' && (
                                    <div className="form-group">
                                        <label htmlFor="personalNumber">Personnummer *</label>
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
                                            <label htmlFor="cardNumber">Kortnummer *</label>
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
                                            <label htmlFor="cardHolder">Kortinnehavare *</label>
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
                                                <label htmlFor="expiryDate">Utgångsdatum *</label>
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
                                                <label htmlFor="cvv">CVV *</label>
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
                                <button type="button" onClick={handleCancel} className="btn btn-secondary">
                                    Avbryt
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Bekräfta bokning
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="sidebar">
                    <div className="booking-summary">
                        <h3>Bokningsdetaljer</h3>
                        <div className="summary-details">
                            <div className="summary-item">
                                <span className="label">Datum:</span>
                                <span className="value">{selectedDate.toLocaleDateString('sv-SE')}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">Tid:</span>
                                <span className="value">{getTimeSlotLabel(selectedTimeSlot)}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">Paket:</span>
                                <span className="value">{packageInfo?.name}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">Moms (25%):</span>
                                <span className="value">{formatPriceWithMoms(calculateMomsAmount(packageInfo?.price || 0))}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">Pris (inkl. moms):</span>
                                <span className="value">{formatPriceWithMoms(packageInfo?.price || 0)}</span>
                            </div>
                            <div className="summary-item">
                                <span className="label">Betalningsmetod:</span>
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
