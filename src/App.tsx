import React, { useState, useEffect } from 'react';
// Component styles are imported globally below; components are lazy-loaded via pages
import Icon from './components/Icon';
import { sv } from './i18n/sv';
import './App.css';
// Ensure critical component styles are loaded globally
// Reverted to global CSS files (non-modules)
import { formatDateLocal } from './utils/dateUtils';
import { STORAGE_KEYS, SWEDISH_MONTHS } from './constants';
import { SwedishHoliday } from './types';
import { getDayAvailability, seedDemoBookings } from './services/bookingService';
import { useHolidays } from './hooks/useHolidays';

const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const BookingSelectionPage = React.lazy(() => import('./pages/BookingSelectionPage'));
const BookingFormPage = React.lazy(() => import('./pages/BookingFormPage'));
const BookingsListPage = React.lazy(() => import('./pages/BookingsListPage'));

type View = 'landing' | 'booking-selection' | 'booking' | 'bookings';

const App: React.FC = () => {
  // Persist current view across reloads
  const VIEW_STORAGE_KEY = STORAGE_KEYS.CURRENT_VIEW;
  const [currentView, setCurrentView] = useState<View>(() => {
    try {
      const stored = localStorage.getItem(VIEW_STORAGE_KEY) as View | null;
      return stored === 'landing' ||
        stored === 'booking-selection' ||
        stored === 'booking' ||
        stored === 'bookings'
        ? stored
        : 'landing';
    } catch {
      return 'landing';
    }
  });
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    try {
      const draft = localStorage.getItem(STORAGE_KEYS.DRAFT_SELECTION);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed?.date) {
          const d = new Date(parsed.date);
          if (!isNaN(d.getTime())) return d;
        }
      }
    } catch {}
    return new Date();
  });
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<'FM' | 'EM' | 'kväll' | null>(() => {
    try {
      const draft = localStorage.getItem(STORAGE_KEYS.DRAFT_SELECTION);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (
          parsed?.timeSlot === 'FM' ||
          parsed?.timeSlot === 'EM' ||
          parsed?.timeSlot === 'kväll'
        ) {
          return parsed.timeSlot;
        }
      }
    } catch {}
    return null;
  });
  const [selectedPackage, setSelectedPackage] = useState<'varm' | 'kall' | null>(() => {
    try {
      const draft = localStorage.getItem(STORAGE_KEYS.DRAFT_SELECTION);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed?.packageType === 'varm' || parsed?.packageType === 'kall') {
          return parsed.packageType;
        }
      }
    } catch {}
    return null;
  });
  const [holidays, setHolidays] = useState<SwedishHoliday[]>([]);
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
    } catch {}
  }, [currentView, VIEW_STORAGE_KEY]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Seed demo bookings once per fresh load (only if none exist)
  useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (!existing || existing === '[]') {
        seedDemoBookings();
      }
    } catch {}
  }, []);

  // holidays are loaded via useHolidays

  const handleSelectionChange = (
    timeSlot: 'FM' | 'EM' | 'kväll' | null,
    packageType: 'varm' | 'kall' | null
  ) => {
    setSelectedTimeSlot(timeSlot);
    setSelectedPackage(packageType);
    try {
      const payload = {
        date: selectedDate ? selectedDate.toISOString() : null,
        timeSlot,
        packageType,
      };
      localStorage.setItem(STORAGE_KEYS.DRAFT_SELECTION, JSON.stringify(payload));
    } catch {}
  };

  const handleBookingComplete = () => {
    setCurrentView('bookings');
    setSelectedTimeSlot(null);
    setSelectedPackage(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.DRAFT_SELECTION);
    } catch {}
  };

  const handleCancelBooking = () => {
    setSelectedTimeSlot(null);
    setSelectedPackage(null);
    setCurrentView('landing');
    try {
      localStorage.removeItem(STORAGE_KEYS.DRAFT_SELECTION);
    } catch {}
  };

  // open/close calendar handled inline to avoid unused handlers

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

  // Persist date change to draft selection
  useEffect(() => {
    try {
      const draftRaw = localStorage.getItem(STORAGE_KEYS.DRAFT_SELECTION);
      const prev = draftRaw ? JSON.parse(draftRaw) : {};
      const payload = {
        ...prev,
        date: selectedDate ? selectedDate.toISOString() : null,
      };
      localStorage.setItem(STORAGE_KEYS.DRAFT_SELECTION, JSON.stringify(payload));
    } catch {}
  }, [selectedDate]);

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
      const isHoliday = availability?.isHoliday;

      let dayClass = 'calendar-day';
      if (isToday) dayClass += ' today';
      if (isSelected) dayClass += ' selected';
      if (isPast) dayClass += ' past';
      // Om det är en officiell helgdag, ge röd färg prioritet
      if (isHoliday) {
        dayClass += ' holiday';
      } else {
        if (isMonday) dayClass += ' monday';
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
        if (!selectedTimeSlot || !selectedPackage) {
          return renderBookingSelectionPage();
        }
        return (
          <BookingFormPage
            selectedDate={selectedDate}
            selectedTimeSlot={selectedTimeSlot}
            selectedPackage={selectedPackage}
            onBookingComplete={handleBookingComplete}
            onCancel={handleCancelBooking}
          />
        );
      case 'bookings':
        return <BookingsListPage onStartBooking={() => setCurrentView('booking-selection')} />;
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
            poster={(process.env.PUBLIC_URL || '') + '/videos/spa-poster.jpg'}
          >
            <source src={(process.env.PUBLIC_URL || '') + '/videos/spa.mp4'} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="video-overlay"></div>
        </>
      )}

      <header
        className={`app-header ${currentView === 'landing' ? 'transparent' : ''} ${isScrolled ? 'scrolled' : ''}`}
      >
        <div className="header-content">
          <div className="header-left">
            <button className="logo" onClick={() => setCurrentView('landing')}>
              <img
                src={
                  (process.env.PUBLIC_URL || '') +
                  (currentView === 'landing' ? '/images/logo-white.svg' : '/images/logo-dark.svg')
                }
                alt="Spa Haven Logo"
                className="logo-image"
              />
            </button>
          </div>
          <div className="header-center"></div>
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
        <React.Suspense
          fallback={<div style={{ padding: 20, textAlign: 'center' }}>Laddar...</div>}
        >
          {renderCurrentView()}
        </React.Suspense>
      </main>

      <footer className={`app-footer ${currentView === 'landing' ? 'landing-footer' : ''}`}>
        <div className="footer-content">
          <div className="footer-left">
            <p>&copy; 2024 Spa Haven. Alla rättigheter förbehållna.</p>
            <p>Öppet alla dagar förutom måndagar och svenska helgdagar</p>
          </div>
          <div className="footer-right">
            <p>Din oas för avkoppling och välbefinnande</p>
            <p>
              <Icon name="mail" size={16} className="footer-icon" />
              Kontakta oss: info@spahaven.se
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
