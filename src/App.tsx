import React, { useState, useEffect } from 'react';
import TimeSlotSelector from './components/TimeSlotSelector';
import BookingForm from './components/BookingForm';
import BookingList from './components/BookingList';
import SpaCalendar from './components/SpaCalendar';
import Icon from './components/Icon';
import './App.css';
import { formatDateLocal, parseLocalDateString } from './utils/dateUtils';
import { getDayAvailability } from './services/bookingService';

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

  useEffect(() => {
    loadHolidays();
  }, []);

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

  const loadHolidays = async () => {
    try {
      const currentYear = new Date().getFullYear();
      const response = await fetch(`https://api.dryg.net/dagar/v2.1/${currentYear}`);
      const data = await response.json();
      console.log('Loaded holidays:', data.dagar?.length || 0, 'holidays');
      console.log('First few holidays:', data.dagar?.slice(0, 3));
      setHolidays(data.dagar || []);
    } catch (error) {
      console.error('Fel vid laddning av helgdagar:', error);
      // Set empty array if API fails
      setHolidays([]);
    }
  };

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
    const fetchYear = async () => {
      try {
        const response = await fetch(`https://api.dryg.net/dagar/v2.1/${currentYear}`);
        const data = await response.json();
        setHolidays(data.dagar || []);
      } catch (e) {
        // keep previous holidays on failure
      }
    };
    fetchYear();
  }, [currentYear]);

  const getMonthName = (month: number) => {
    const months = [
      'Januari', 'Februari', 'Mars', 'April', 'Maj', 'Juni',
      'Juli', 'Augusti', 'September', 'Oktober', 'November', 'December'
    ];
    return months[month];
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
      // إذا كان يوم عطلة رسمية، نعطي الأولوية لونه الأحمر
      if (isHoliday) {
        dayClass += " holiday";
      } else {
        if (isMonday) dayClass += " monday";
      }

      // Tooltip content
      let tooltipText = '';
      let tooltipType: 'available' | 'closed' = 'available';
      if (isHoliday) {
        tooltipText = 'Röd dag – Stängd';
        tooltipType = 'closed';
      } else if (isMonday) {
        tooltipText = 'Måndag – Stängd';
        tooltipType = 'closed';
      } else if (isPast) {
        tooltipText = 'Stängd';
        tooltipType = 'closed';
      } else if (availability?.isOpen) {
        tooltipText = 'Ledig';
        tooltipType = 'available';
      } else {
        tooltipText = 'Stängd';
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





  const renderLandingPage = () => {
    return (
      <div className="landing-page">
        <div className="landing-hero">
          <div className="hero-content">
            <h1>Spa Haven</h1>
            <p>Boka din spa-upplevelse enkelt och snabbt</p>

            <div className="booking-form">
              <div className="date-input-group">
                <label htmlFor="booking-date">Välj datum:</label>
                <input
                  type="text"
                  id="booking-date"
                  value={selectedDate.toLocaleDateString('sv-SE', { year: 'numeric', month: 'long', day: 'numeric' })}
                  readOnly
                  onClick={() => setIsCalendarOpen(true)}
                  className="date-input"
                />
              </div>

              {isCalendarOpen && (
                <div className="calendar-overlay">
                  <div className="calendar-modal">
                    <div className="calendar-full">
                      <div className="calendar-header">
                        <h3>Välj datum</h3>
                        <button
                          onClick={() => setIsCalendarOpen(false)}
                          className="close-calendar-btn"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="calendar-content">
                        <div className="calendar-navigation">
                          <button
                            onClick={handlePreviousMonth}
                            className="month-nav-btn"
                          >
                            ←
                          </button>
                          <span className="current-month-year">
                            {getMonthName(currentMonth)} {currentYear}
                          </span>
                          <button
                            onClick={handleNextMonth}
                            className="month-nav-btn"
                          >
                            →
                          </button>
                        </div>
                        <div className="calendar-weekdays">
                          <div className="weekday">Mån</div>
                          <div className="weekday">Tis</div>
                          <div className="weekday">Ons</div>
                          <div className="weekday">Tor</div>
                          <div className="weekday">Fre</div>
                          <div className="weekday">Lör</div>
                          <div className="weekday">Sön</div>
                        </div>
                        <div className="calendar-grid">
                          {generateCalendarDays()}
                        </div>
                        <button
                          onClick={() => setIsCalendarOpen(false)}
                          className="btn btn-primary"
                        >
                          Klar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={() => setCurrentView('booking-selection')}
                className="btn btn-primary boka-btn"
              >
                Boka
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };



  const renderBookingSelectionPage = () => {
    return (
      <div className="booking-selection-page">
        <div className="main-layout">
          <div className="main-content">
            <TimeSlotSelector
              selectedDate={selectedDate}
              holidays={holidays}
              onSelectionChange={handleSelectionChange}
              onBookingClick={() => setCurrentView('booking')}
            />
          </div>

          <div className="sidebar">
            {isCalendarOpen ? (
              <div className="calendar-full">
                <div className="calendar-header">
                  <h3>Välj nytt datum</h3>
                  <button
                    onClick={() => setIsCalendarOpen(false)}
                    className="close-calendar-btn"
                  >
                    ✕
                  </button>
                </div>
                <div className="calendar-content">
                  <div className="calendar-navigation">
                    <button
                      onClick={handlePreviousMonth}
                      className="month-nav-btn"
                    >
                      ←
                    </button>
                    <span className="current-month-year">
                      {getMonthName(currentMonth)} {currentYear}
                    </span>
                    <button
                      onClick={handleNextMonth}
                      className="month-nav-btn"
                    >
                      →
                    </button>
                  </div>
                  <div className="calendar-weekdays">
                    <div className="weekday">Mån</div>
                    <div className="weekday">Tis</div>
                    <div className="weekday">Ons</div>
                    <div className="weekday">Tor</div>
                    <div className="weekday">Fre</div>
                    <div className="weekday">Lör</div>
                    <div className="weekday">Sön</div>
                  </div>
                  <div className="calendar-grid">
                    {generateCalendarDays()}
                  </div>
                  <button
                    onClick={() => {
                      setIsCalendarOpen(false);
                    }}
                    className="btn btn-primary"
                  >
                    Fortsätt
                  </button>
                </div>
              </div>
            ) : (
              <div className="booking-summary">
                <h3>Valt datum</h3>
                <div className="summary-details">
                  <div className="date-info">
                    <div className="date-item">
                      <span className="date-label">Datum:</span>
                      <span className="date-value">
                        {selectedDate.toLocaleDateString('sv-SE', {
                          day: 'numeric',
                          month: 'short',
                          weekday: 'long'
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="booking-info">
                    <div className="info-item">
                      <span className="info-label">Typ:</span>
                      <span className="info-value">Spa-behandling</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Tid:</span>
                      <span className="info-value">Välj tidsperiod</span>
                    </div>
                  </div>

                  <button
                    onClick={handleChangeDate}
                    className="btn btn-secondary change-search-btn"
                  >
                    Ändra datum
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'landing':
        return renderLandingPage();

      case 'booking-selection':
        return renderBookingSelectionPage();
      case 'booking':
        return (
          <div className="booking-form-page">
            <BookingForm
              selectedDate={selectedDate}
              selectedTimeSlot={selectedTimeSlot!}
              selectedPackage={selectedPackage!}
              onBookingComplete={handleBookingComplete}
              onCancel={handleCancelBooking}
            />
          </div>
        );
      case 'bookings':
        return (
          <div className="bookings-list-page">
            <BookingList />
          </div>
        );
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
              HEM
            </button>
            <button
              className={`nav-btn ${currentView === 'bookings' ? 'active' : ''}`}
              onClick={() => setCurrentView('bookings')}
            >
              BOKNINGAR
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
