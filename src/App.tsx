import React, { useState, useEffect } from 'react';
import TimeSlotSelector from './components/TimeSlotSelector';
import SpaCalendar from './components/SpaCalendar';
import LandingPage from './pages/LandingPage';
import BookingSelectionPage from './pages/BookingSelectionPage';
import BookingFormPage from './pages/BookingFormPage';
import BookingsListPage from './pages/BookingsListPage';
import Icon from './components/Icon';
import { sv } from './i18n/sv';
import './App.css';
import { formatDateLocal, parseLocalDateString } from './utils/dateUtils';
import { getDayAvailability } from './services/bookingService';
import { useHolidays } from './hooks/useHolidays';
import { SWEDISH_MONTHS } from './constants';


type View = 'landing' | 'booking-selection' | 'booking' | 'bookings';

const App: React.FC = () => {
  // Persist current view across reloads
  const VIEW_STORAGE_KEY = 'currentView';
  const [currentView, setCurrentView] = useState<View>(() => {
    try {
      const stored = localStorage.getItem(VIEW_STORAGE_KEY) as View | null;
      return stored === 'landing' || stored === 'booking-selection' || stored === 'booking' || stored === 'bookings'
        ? stored
        : 'landing';
    } catch {
      return 'landing';
    }
  });
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<'FM' | 'EM' | 'kväll' | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<'varm' | 'kall' | null>(null);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const holidaysHook = useHolidays(currentYear);
  useEffect(() => {
    setHolidays(holidaysHook.holidays);
  }, [holidaysHook.holidays]);

  // Save view on change so refresh keeps same page
  useEffect(() => {
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, currentView);
    } catch { }
  }, [currentView]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // holidays are loaded via useHolidays

  const handleSelectionChange = (timeSlot: 'FM' | 'EM' | 'kväll' | null, packageType: 'varm' | 'kall' | null) => {
    setSelectedTimeSlot(timeSlot);
    setSelectedPackage(packageType);
  };

  const handleBookingComplete = () => {
    setCurrentView('bookings');
    setSelectedTimeSlot(null);
    setSelectedPackage(null);
  };

  const handleCancelBooking = () => {
    setSelectedTimeSlot(null);
    setSelectedPackage(null);
    setCurrentView('landing');
  };

  const handleChangeDate = () => {
    setIsCalendarOpen(true);
  };

  const handlePreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Reload holidays when the year changes (ensures proper holiday coloring across years)
  useEffect(() => {
    // handled by useHolidays
  }, [currentYear]);

  const getMonthName = (month: number) => {
    return SWEDISH_MONTHS[month];
  };

  const generateCalendarDays = () => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

    // Convert to Swedish calendar (Monday = 0, Sunday = 6)
    // JavaScript: Sunday = 0, Monday = 1, ..., Saturday = 6
    // Swedish: Monday = 0, Tuesday = 1, ..., Sunday = 6
    const swedishFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    const days: React.ReactNode[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < swedishFirstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Build today's local midnight for stable comparisons
    const now = new Date();
    const todayAtMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dateStr = formatDateLocal(date);
      const availability = getDayAvailability(dateStr, holidays as any);
      const isToday = date.toDateString() === todayAtMidnight.toDateString();
      const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
      const isPast = date < todayAtMidnight;
      const dayOfWeek = date.getDay();
      const isMonday = dayOfWeek === 1; // Monday = 1 in JavaScript
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
      const isHoliday = availability?.isHoliday;

      let dayClass = "calendar-day";
      if (isToday) dayClass += " today";
      if (isSelected) dayClass += " selected";
      if (isPast) dayClass += " past";
      // Om det är en officiell helgdag, ge röd färg prioritet
      if (isHoliday) {
        dayClass += " holiday";
      } else {
        if (isMonday) dayClass += " monday";
      }

      // Tooltip content
      let tooltipText = '';
      let tooltipType: 'available' | 'closed' = 'available';
      if (isHoliday) {
        tooltipText = sv.calendar.rödDagStängd;
        tooltipType = 'closed';
      } else if (isMonday) {
        tooltipText = sv.calendar.måndagStängd;
        tooltipType = 'closed';
      } else if (isPast) {
        tooltipText = sv.calendar.stängd;
        tooltipType = 'closed';
      } else if (availability?.isOpen) {
        tooltipText = sv.calendar.ledig;
        tooltipType = 'available';
      } else {
        tooltipText = sv.calendar.stängd;
        tooltipType = 'closed';
      }

      days.push(
        <div
          key={day}
          className={dayClass}
          onClick={() => {
            if (!isPast && availability?.isOpen) {
              setSelectedDate(date);
            }
          }}
        >
          <span className="day-number">{day}</span>
          <div className={`day-tooltip ${tooltipType}`}>{tooltipText}</div>
        </div>
      );
    }

    // Add trailing empty cells to complete the last week row (ensure consistent 7-column rows)
    const totalCells = swedishFirstDay + daysInMonth;
    const trailingEmptyCount = (7 - (totalCells % 7)) % 7;
    for (let i = 0; i < trailingEmptyCount; i++) {
      days.push(<div key={`empty-tail-${i}`} className="calendar-day empty"></div>);
    }

    return days;
  };





  const renderLandingPage = () => (
    <LandingPage
      selectedDate={selectedDate}
      isCalendarOpen={isCalendarOpen}
      currentMonth={currentMonth}
      currentYear={currentYear}
      onOpenCalendar={() => setIsCalendarOpen(true)}
      onCloseCalendar={() => setIsCalendarOpen(false)}
      onPrevMonth={handlePreviousMonth}
      onNextMonth={handleNextMonth}
      getMonthName={getMonthName}
      generateCalendarDays={generateCalendarDays}
      onGoToBookingSelection={() => setCurrentView('booking-selection')}
    />
  );



  const renderBookingSelectionPage = () => (
    <BookingSelectionPage
      selectedDate={selectedDate}
      holidays={holidays}
      isCalendarOpen={isCalendarOpen}
      currentMonth={currentMonth}
      currentYear={currentYear}
      onPrevMonth={handlePreviousMonth}
      onNextMonth={handleNextMonth}
      getMonthName={getMonthName}
      generateCalendarDays={generateCalendarDays}
      onChangeDate={() => setIsCalendarOpen(!isCalendarOpen)}
      onSelectionChange={handleSelectionChange}
      onGoToBooking={() => setCurrentView('booking')}
    />
  );

  const renderCurrentView = () => {
    switch (currentView) {
      case 'landing':
        return renderLandingPage();

      case 'booking-selection':
        return renderBookingSelectionPage();
      case 'booking':
        return (
          <BookingFormPage
            selectedDate={selectedDate}
            selectedTimeSlot={selectedTimeSlot!}
            selectedPackage={selectedPackage!}
            onBookingComplete={handleBookingComplete}
            onCancel={handleCancelBooking}
          />
        );
      case 'bookings':
        return <BookingsListPage />;
      default:
        return renderLandingPage();
    }
  };

  return (
    <div className="app">
      {/* Video Background for Landing Page */}
      {currentView === 'landing' && (
        <>
          <video
            className="video-background"
            autoPlay
            muted
            loop
            playsInline
            poster="/videos/spa-poster.jpg"
          >
            <source src="/videos/spa.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="video-overlay"></div>
        </>
      )}

      <header className={`app-header ${currentView === 'landing' ? 'transparent' : ''} ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header-content">
          <div className="header-left">
            <button className="logo" onClick={() => setCurrentView('landing')}>
              <img
                src={currentView === 'landing' ? '/images/logo-white.svg' : '/images/logo-dark.svg'}
                alt="Spa Haven Logo"
                className="logo-image"
              />
            </button>
          </div>
          <div className="header-center">
          </div>
          <nav className="app-nav">
            <button
              className={`nav-btn ${currentView === 'landing' ? 'active' : ''}`}
              onClick={() => setCurrentView('landing')}
            >
              {sv.nav.hem}
            </button>
            <button
              className={`nav-btn ${currentView === 'bookings' ? 'active' : ''}`}
              onClick={() => setCurrentView('bookings')}
            >
              {sv.nav.bokningar}
            </button>
          </nav>
        </div>
      </header>

      <main className="app-main">
        {renderCurrentView()}
      </main>

      <footer className={`app-footer ${currentView === 'landing' ? 'landing-footer' : ''}`}>
        <div className="footer-content">
          <div className="footer-left">
            <p>&copy; 2024 Spa Haven. Alla rättigheter förbehållna.</p>
            <p>Öppet alla dagar förutom måndagar och svenska helgdagar</p>
          </div>
          <div className="footer-right">
            <p>
              <Icon name="spa-leaf" size={16} className="footer-icon" />
              Din oas för avkoppling och välbefinnande
            </p>
            <p>
              <Icon name="phone" size={16} className="footer-icon" />
              Kontakta oss: info@spahaven.se
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
