import { SpaPackage, TimeSlot } from '../types';

export const spaPackages: SpaPackage[] = [
    {
        type: 'varm',
        name: 'Varm Spa',
        duration: 120, // 2 hours
        price: 1200
    },
    {
        type: 'kall',
        name: 'Kall Spa',
        duration: 90, // 1.5 hours
        price: 800
    }
];

export const timeSlots: TimeSlot[] = [
    {
        id: 'FM',
        label: 'Förmiddag',
        startTime: '09:00',
        endTime: '12:00'
    },
    {
        id: 'EM',
        label: 'Eftermiddag',
        startTime: '13:00',
        endTime: '16:00'
    },
    {
        id: 'kväll',
        label: 'Kväll',
        startTime: '17:00',
        endTime: '20:00'
    }
];

export const getTimeSlotByType = (type: 'FM' | 'EM' | 'kväll'): TimeSlot => {
    return timeSlots.find(slot => slot.id === type) || timeSlots[0];
};
