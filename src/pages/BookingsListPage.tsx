import React from 'react';
import BookingList from '../components/BookingList';

interface BookingsListPageProps {
  onStartBooking?: () => void;
}

const BookingsListPage: React.FC<BookingsListPageProps> = ({ onStartBooking }) => {
  return (
    <div className="bookings-list-page">
      <BookingList onStartBooking={onStartBooking} />
    </div>
  );
};

export default BookingsListPage;
