export const SWEDISH_MONTHS = [
  'Januari',
  'Februari',
  'Mars',
  'April',
  'Maj',
  'Juni',
  'Juli',
  'Augusti',
  'September',
  'Oktober',
  'November',
  'December',
] as const;

export const TIME_SLOTS = ['FM', 'EM', 'kväll'] as const;

export const TIME_SLOT_LABELS: Record<'FM' | 'EM' | 'kväll', string> = {
  FM: 'Förmiddag (09:00-12:00)',
  EM: 'Eftermiddag (13:00-16:00)',
  kväll: 'Kväll (17:00-20:00)',
};

// LocalStorage keys
export const STORAGE_KEYS = {
  BOOKINGS: 'spa_bookings',
  CURRENT_VIEW: 'currentView',
  DRAFT_SELECTION: 'draft_selection',
  DRAFT_FORM: 'draft_form',
} as const;
