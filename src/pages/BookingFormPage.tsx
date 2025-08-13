import React from 'react';
import BookingForm from '../components/BookingForm';

interface BookingFormPageProps {
    selectedDate: Date;
    selectedTimeSlot: 'FM' | 'EM' | 'kväll';
    selectedPackage: 'varm' | 'kall';
    onBookingComplete: () => void;
    onCancel: () => void;
}

const BookingFormPage: React.FC<BookingFormPageProps> = ({
    selectedDate,
    selectedTimeSlot,
    selectedPackage,
    onBookingComplete,
    onCancel
}) => {
    return (
        <div className="booking-form-page">
            <BookingForm
                selectedDate={selectedDate}
                selectedTimeSlot={selectedTimeSlot}
                selectedPackage={selectedPackage}
                onBookingComplete={onBookingComplete}
                onCancel={onCancel}
            />
        </div>
    );
};

export default BookingFormPage;


