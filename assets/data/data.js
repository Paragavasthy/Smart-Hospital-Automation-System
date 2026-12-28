// Shared application state & localStorage persistence for MedFlow AI
const MEDFLOW_STORAGE_KEY = 'medflow_ai_state_v1';

const DEFAULT_STATE = {
    hospitalFilter: 'All',
    mapFilter: 'All',
    selectedHospitalId: 1,
    selectedSlot: '10:00 AM',
    tokenCounter: 105,
    selectedRating: 5,
    activeBedHospitalId: null,
    followupEnabled: true,

    hospitals: [
        {
            id: 1, name: 'SMS Hospital', type: 'Government', area: 'JLN Marg, Jaipur', fee: 50,
            rating: 4.5, beds: { ICU: 4, Oxygen: 12, General: 28 },
            doctors: ['Dr. Rajesh Sharma (General Medicine)', 'Dr. Anita Verma (Cardiology)', 'Dr. V.K. Gupta (Orthopedics)'],
            slots: [
                { time: '09:30 AM', booked: false },
                { time: '10:00 AM', booked: false },
                { time: '10:30 AM', booked: true },
                { time: '11:30 AM', booked: false },
                { time: '02:00 PM', booked: false },
                { time: '04:00 PM', booked: false }
            ]
        },
        {
            id: 2, name: 'Fortis Escorts Hospital', type: 'Private', area: 'Malviya Nagar, Jaipur', fee: 650,
            rating: 4.8, beds: { ICU: 7, Oxygen: 15, General: 20 },
            doctors: ['Dr. Sanjay Mehta (Cardiology)', 'Dr. Priya Nair (Pediatrics)', 'Dr. R.K. Joshi (Neurology)'],
            slots: [
                { time: '09:30 AM', booked: false },
                { time: '10:00 AM', booked: false },
                { time: '11:00 AM', booked: false },
                { time: '12:00 PM', booked: false },
                { time: '03:00 PM', booked: true },
                { time: '05:00 PM', booked: false }
            ]
        },
        {
            id: 3, name: 'District Government Hospital', type: 'Government', area: 'Shastri Nagar, Jaipur', fee: 30,
            rating: 4.2, beds: { ICU: 2, Oxygen: 9, General: 18 },
            doctors: ['Dr. Manoj Tiwari (General Physician)', 'Dr. Sunita Rao (Gynecology)'],
            slots: [
                { time: '09:00 AM', booked: false },
                { time: '10:00 AM', booked: false },
                { time: '11:30 AM', booked: false },
                { time: '01:00 PM', booked: false },
                { time: '03:30 PM', booked: false },
                { time: '04:30 PM', booked: false }
            ]
        },
        {
            id: 4, name: 'Narayana Multispeciality', type: 'Private', area: 'Pratap Nagar, Jaipur', fee: 550,
            rating: 4.7, beds: { ICU: 6, Oxygen: 11, General: 22 },
            doctors: ['Dr. Amit Kulkarni (Oncology)', 'Dr. Neha Kapoor (Dermatology)'],
            slots: [
                { time: '09:30 AM', booked: false },
                { time: '10:30 AM', booked: false },
                { time: '12:00 PM', booked: false },
                { time: '02:30 PM', booked: false },
                { time: '04:00 PM', booked: false },
                { time: '05:30 PM', booked: false }
            ]
        }
    ],

    ambulances: [
        { id: 'AMB-101', name: 'SMS Trauma Ambulance #4', distance: '1.2 km', eta: '5 mins', status: 'Available', kit: ['Oxygen Cylinder', 'First-Aid Kit', 'Defibrillator', 'Stretcher'] },
        { id: 'AMB-102', name: 'Fortis Cardiac ICU Van', distance: '2.8 km', eta: '9 mins', status: 'Available', kit: ['Oxygen Cylinder', 'Ventilator', 'Defibrillator', 'First-Aid Kit'] },
        { id: 'AMB-103', name: '108 Govt Emergency Unit', distance: '1.9 km', eta: '7 mins', status: 'Available', kit: ['Oxygen Cylinder', 'First-Aid Kit', 'Stretcher'] },
        { id: 'AMB-104', name: 'Narayana Rapid Rescue', distance: '3.5 km', eta: '12 mins', status: 'Available', kit: ['Oxygen Cylinder', 'First-Aid Kit', 'Defibrillator', 'Stretcher'] }
    ],

    mapPlaces: [
        { id: 1, name: 'SMS Hospital', type: 'Hospital', dist: '1.4 km', status: 'Open 24x7', lat: 26.9065, lng: 75.8180, address: 'JLN Marg, Jaipur' },
        { id: 2, name: 'Fortis Escorts Hospital', type: 'Hospital', dist: '4.1 km', status: 'Open 24x7', lat: 26.8456, lng: 75.8025, address: 'Malviya Nagar, Jaipur' },
        { id: 3, name: 'Jan Aushadhi Dispensary', type: 'Dispensary', dist: '0.9 km', status: 'Open till 9 PM', lat: 26.9124, lng: 75.7873, address: 'Civil Lines, Jaipur' },
        { id: 4, name: 'Govt. Satellite Dispensary', type: 'Dispensary', dist: '2.2 km', status: 'Open till 6 PM', lat: 26.8980, lng: 75.8300, address: 'Adarsh Nagar, Jaipur' },
        { id: 5, name: 'Apollo Pharmacy 24x7', type: 'Pharmacy', dist: '0.6 km', status: 'Open 24x7', lat: 26.9020, lng: 75.8010, address: 'C-Scheme, Jaipur' },
        { id: 6, name: 'MedPlus Health Store', type: 'Pharmacy', dist: '1.8 km', status: 'Open till 11 PM', lat: 26.8850, lng: 75.7920, address: 'Bapu Nagar, Jaipur' }
    ],

    bookings: [
        {
            token: '#A-104', hospitalId: 1, hospitalName: 'SMS Hospital', hospitalType: 'Government',
            doctor: 'Dr. Rajesh Sharma (General Medicine)', date: '2026-12-26', slot: '10:30 AM',
            fee: 50, method: 'UPI', status: 'Confirmed'
        }
    ],

    emergenciesCount: 0,
    totalRefunds: 0,

    n8nLogs: [
        { time: '21:50:12', method: 'POST', path: '/webhook/book-slot', msg: 'Token #A-104 generated & WhatsApp sent' },
        { time: '21:50:13', method: 'CRON', path: '/scheduler/reminders', msg: 'Queued 1-day & 2-hr reminders for #A-104' }
    ],

    feedbacks: [
        { hospital: 'Fortis Escorts Hospital', rating: 5, comment: 'Smooth WhatsApp booking and instant token # received!', time: '2 hours ago' },
        { hospital: 'SMS Hospital (Government)', rating: 4, comment: 'Live slot availability saved a lot of waiting time.', time: 'Yesterday' }
    ]
};

function loadState() {
    try {
        const saved = localStorage.getItem(MEDFLOW_STORAGE_KEY);
        if (saved) return JSON.parse(saved);
    } catch (e) {
        console.warn('Could not read localStorage, using defaults.', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
    try {
        localStorage.setItem(MEDFLOW_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
        console.warn('Could not save state to localStorage.', e);
    }
}

const state = loadState();
