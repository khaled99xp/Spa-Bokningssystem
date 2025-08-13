export interface SpaPackage {
  type: 'varm' | 'kall';
  name: string;
  duration: number; // i minuter
  price: number;
}

export interface TimeSlot {
  id: 'FM' | 'EM' | 'kväll';
  label: string;
  startTime: string;
  endTime: string;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  date: string;
  timeSlot: 'FM' | 'EM' | 'kväll';
  packageType: 'varm' | 'kall';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'onsite' | 'creditcard';
  createdAt: string;
}

export interface SwedishHoliday {
  datum: string;
  'röd dag': string;
  veckodag: string;
  'arbetsfri dag': string;
  'dag före röd dag': string;
  klämdag: string;
  helgdag: string;
}

export interface DayAvailability {
  isOpen: boolean;
  isHoliday: boolean;
  isMonday: boolean;
  isWeekend: boolean;
  timeSlots: {
    FM: {
      varm: boolean;
      kall: boolean;
    };
    EM: {
      varm: boolean;
      kall: boolean;
    };
    kväll: {
      varm: boolean;
      kall: boolean;
    };
  };
}
