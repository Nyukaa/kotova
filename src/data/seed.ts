import type { District, Shift, Worker } from '../types';

// All data is fictional. Coordinates are approximate district centres.

export const DEMO_DATE_LABEL = 'Maanantai 30.11.2026';

export const DISTRICTS: District[] = [
  { id: 'kamppi', name: 'Kamppi', postcode: '00100', lat: 60.1685, lng: 24.9317 },
  { id: 'kallio', name: 'Kallio', postcode: '00530', lat: 60.1843, lng: 24.9503 },
  { id: 'pitajanmaki', name: 'Pitäjänmäki', postcode: '00370', lat: 60.2225, lng: 24.8586 },
  { id: 'tapiola', name: 'Tapiola', postcode: '02100', lat: 60.1757, lng: 24.805 },
  { id: 'vuosaari', name: 'Vuosaari', postcode: '00980', lat: 60.2088, lng: 25.145 },
];

export const WORKERS: Worker[] = [
  { id: 'aino', name: 'Aino Virtanen', hoursOtherDays: 32, maxWeeklyHours: 37.5 },
  { id: 'mikko', name: 'Mikko Laine', hoursOtherDays: 31, maxWeeklyHours: 37.5 },
  { id: 'sara', name: 'Sara Heikkinen', hoursOtherDays: 26, maxWeeklyHours: 37.5 },
  { id: 'joonas', name: 'Joonas Koskinen', hoursOtherDays: 24, maxWeeklyHours: 37.5 },
  { id: 'elina', name: 'Elina Niemi', hoursOtherDays: 20, maxWeeklyHours: 37.5 },
];

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

export const SEED_SHIFTS: Shift[] = [
  {
    id: 's1',
    customer: 'Asiakas 101',
    districtId: 'kamppi',
    start: h(8),
    end: h(12),
    originalWorkerId: 'aino',
    workerId: 'aino',
    status: 'planned',
  },
  {
    id: 's2',
    customer: 'Asiakas 102',
    districtId: 'pitajanmaki',
    start: h(9),
    end: h(13),
    originalWorkerId: 'mikko',
    workerId: 'mikko',
    status: 'planned',
  },
  {
    id: 's3',
    customer: 'Asiakas 103',
    districtId: 'tapiola',
    start: h(12, 30),
    end: h(16, 30),
    originalWorkerId: 'sara',
    workerId: 'sara',
    status: 'planned',
  },
  {
    id: 's4',
    customer: 'Asiakas 104',
    districtId: 'kallio',
    start: h(14),
    end: h(18),
    originalWorkerId: 'joonas',
    workerId: 'joonas',
    status: 'planned',
  },
  {
    id: 's5',
    customer: 'Asiakas 105',
    districtId: 'vuosaari',
    start: h(15),
    end: h(19),
    originalWorkerId: 'elina',
    workerId: 'elina',
    status: 'planned',
  },
];
