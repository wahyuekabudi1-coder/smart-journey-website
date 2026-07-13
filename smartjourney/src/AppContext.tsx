import React, { createContext, useContext, useState, useEffect } from 'react';
import { ActivePage, Booking, Tour } from './types';
import { TOURS } from './data';

interface AppContextProps {
  activePage: ActivePage;
  setPage: (page: ActivePage) => void;
  currency: 'USD' | 'IDR';
  setCurrency: (currency: 'USD' | 'IDR') => void;
  isPrivacyOpen: boolean;
  setPrivacyOpen: (open: boolean) => void;
  isTermsOpen: boolean;
  setTermsOpen: (open: boolean) => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'bookingDate' | 'status'>) => Booking;
  updateBookingStatus: (id: string, status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Refunded', paymentStatus?: 'Unpaid' | 'Paid' | 'Pending') => void;
  formatPrice: (usdPrice: number, idrPrice: number) => string;
  tours: Tour[];
  addTour: (tour: Tour) => void;
  updateTour: (tour: Tour) => void;
  deleteTour: (id: string) => void;
  schedules: any[];
  addSchedule: (schedule: any) => void;
  updateSchedule: (schedule: any) => void;
  deleteSchedule: (id: string) => void;
  logs: any[];
  addLog: (message: string, type?: 'tour' | 'rental' | 'taxi' | 'airport' | 'system') => void;
  searchParams: {
    destination?: string;
    date?: string;
    guests?: number;
    tourType?: string;
    airport?: string;
    pickupLocation?: string;
    pickupTime?: string;
    returnDate?: string;
    vehicleType?: string;
    withDriver?: boolean;
  };
  setSearchParams: (params: any) => void;
  maxBookingsPerDay: number;
  setMaxBookingsPerDay: (limit: number) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePageState] = useState<ActivePage>('home');
  const [currency, setCurrency] = useState<'USD' | 'IDR'>('USD');
  const [isPrivacyOpen, setPrivacyOpen] = useState(false);
  const [isTermsOpen, setTermsOpen] = useState(false);
  const [maxBookingsPerDay, setMaxBookingsPerDayState] = useState<number>(() => {
    const stored = localStorage.getItem('smartjourney_max_bookings_per_day');
    return stored ? parseInt(stored, 10) : 5;
  });

  const setMaxBookingsPerDay = (limit: number) => {
    setMaxBookingsPerDayState(limit);
    localStorage.setItem('smartjourney_max_bookings_per_day', limit.toString());
  };
  
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const stored = localStorage.getItem('smartjourney_bookings');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse bookings', e);
      }
    }
    const seedBooking: Booking = {
      id: 'SJ-2026-9823',
      type: 'tour',
      serviceName: 'Mount Bromo Midnight Sunrise Tour',
      details: {
        date: '2026-07-15',
        guests: 2,
        vehicleName: 'Toyota Innova Reborn',
        pickupLocation: 'Surabaya Hotel'
      },
      totalPrice: 98,
      totalPriceIDR: 1500000,
      customerName: 'Alex Carter',
      customerEmail: 'alex.carter@gmail.com',
      customerPhone: '+61 412 345 678',
      bookingDate: '2026-07-05 20:15:00',
      status: 'Confirmed',
      paymentStatus: 'Unpaid'
    };
    localStorage.setItem('smartjourney_bookings', JSON.stringify([seedBooking]));
    return [seedBooking];
  });

  const [searchParams, setSearchParams] = useState<any>({});
  
  // Custom states for Admin Panel (Synchronized instantly for customer-facing live publication)
  const [tours, setTours] = useState<Tour[]>(() => {
    const stored = localStorage.getItem('smartjourney_tours');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse tours', e);
      }
    }
    localStorage.setItem('smartjourney_tours', JSON.stringify(TOURS));
    return TOURS;
  });

  const [schedules, setSchedules] = useState<any[]>(() => {
    const stored = localStorage.getItem('smartjourney_schedules');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse schedules', e);
      }
    }
    const defaultSchedules = [
      { id: 'sc-1', date: '2026-07-10', type: 'peak', surcharge: 20, note: 'Idul Adha Peak Holiday' },
      { id: 'sc-2', date: '2026-07-15', type: 'allocation', tourId: 'bromo', driver: 'Budi Santoso', vehicle: 'Innova Reborn (L 1289 AA)' },
      { id: 'sc-3', date: '2026-07-20', type: 'blocked', note: 'Kawah Ijen Closed for Monthly Conservation Maintenance' }
    ];
    localStorage.setItem('smartjourney_schedules', JSON.stringify(defaultSchedules));
    return defaultSchedules;
  });

  const [logs, setLogs] = useState<any[]>(() => {
    const stored = localStorage.getItem('smartjourney_logs');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse logs', e);
      }
    }
    const defaultLogs = [
      { time: '2026-07-07 08:30', event: 'System initialized successfully' },
      { time: '2026-07-07 08:35', event: 'OTA API endpoints online' },
      { time: '2026-07-07 09:00', event: 'Synchronized pricing parameters with Bank Indonesia exchange rates' }
    ];
    localStorage.setItem('smartjourney_logs', JSON.stringify(defaultLogs));
    return defaultLogs;
  });

  // Sync with URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.split('?')[0].replace('#/', '');
      const validPages: ActivePage[] = ['home', 'tours', 'airport', 'taxi', 'partnerships', 'contact', 'bookings', 'car-rental', 'about', 'midtrans-pay', 'admin'];
      if (validPages.includes(hash as ActivePage)) {
        setActivePageState(hash as ActivePage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (hash === '') {
        setActivePageState('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Run once on mount

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const setPage = (page: ActivePage) => {
    setActivePageState(page);
    window.location.hash = `#/${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addBooking = (bookingData: Omit<Booking, 'id' | 'bookingDate' | 'status'>): Booking => {
    const targetDate = bookingData.details?.date;
    if (targetDate) {
      const isBlocked = (schedules || []).some(s => s.date === targetDate && s.type === 'blocked');
      const confirmedCount = bookings.filter(b => 
        b.details && 
        b.details.date === targetDate && 
        (b.status === 'Confirmed' || b.status === 'Completed')
      ).length;
      
      if (isBlocked) {
        throw new Error('Maaf, tanggal ini telah ditutup oleh pihak operasional (Blackout Date).');
      }
      if (confirmedCount >= maxBookingsPerDay) {
        throw new Error(`Maaf, kuota pemesanan harian (${maxBookingsPerDay} slot) untuk tanggal ini telah penuh.`);
      }
    }

    const id = `SJ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const bookingDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const newBooking: Booking = {
      ...bookingData,
      id,
      bookingDate,
      status: 'Confirmed', // Instantly confirm for premium customer delight!
      paymentStatus: 'Unpaid'
    };

    const updated = [newBooking, ...bookings];
    setBookings(updated);
    localStorage.setItem('smartjourney_bookings', JSON.stringify(updated));
    addLog(`New booking ${id} received for ${bookingData.serviceName}`);
    return newBooking;
  };

  const updateBookingStatus = (
    id: string, 
    status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Refunded', 
    paymentStatus?: 'Unpaid' | 'Paid' | 'Pending'
  ) => {
    const updated = bookings.map(b => {
      if (b.id === id) {
        return { 
          ...b, 
          status, 
          paymentStatus: paymentStatus !== undefined ? paymentStatus : b.paymentStatus 
        };
      }
      return b;
    });
    setBookings(updated);
    localStorage.setItem('smartjourney_bookings', JSON.stringify(updated));
    addLog(`Booking ${id} status updated to ${status}${paymentStatus ? ` (${paymentStatus})` : ''}`);
  };

  // Tours actions
  const addTour = (tour: Tour) => {
    const updated = [tour, ...tours];
    setTours(updated);
    localStorage.setItem('smartjourney_tours', JSON.stringify(updated));
    addLog(`New trip package created: ${tour.name} (${tour.id})`);
  };

  const updateTour = (updatedTour: Tour) => {
    const updated = tours.map(t => t.id === updatedTour.id ? updatedTour : t);
    setTours(updated);
    localStorage.setItem('smartjourney_tours', JSON.stringify(updated));
    addLog(`Trip package ${updatedTour.id} updated details by admin`);
  };

  const deleteTour = (id: string) => {
    const updated = tours.filter(t => t.id !== id);
    setTours(updated);
    localStorage.setItem('smartjourney_tours', JSON.stringify(updated));
    addLog(`Trip package ${id} removed from the inventory`);
  };

  // Schedules
  const addSchedule = (schedule: any) => {
    const newSchedule = { ...schedule, id: `sc-${Date.now()}` };
    const updated = [newSchedule, ...schedules];
    setSchedules(updated);
    localStorage.setItem('smartjourney_schedules', JSON.stringify(updated));
    addLog(`Added schedule rule: ${schedule.type} on ${schedule.date}`);
  };

  const updateSchedule = (updatedSchedule: any) => {
    const updated = schedules.map(s => s.id === updatedSchedule.id ? updatedSchedule : s);
    setSchedules(updated);
    localStorage.setItem('smartjourney_schedules', JSON.stringify(updated));
    addLog(`Updated schedule rule ${updatedSchedule.id}`);
  };

  const deleteSchedule = (id: string) => {
    const updated = schedules.filter(s => s.id !== id);
    setSchedules(updated);
    localStorage.setItem('smartjourney_schedules', JSON.stringify(updated));
    addLog(`Deleted schedule rule ${id}`);
  };

  // Logs
  const addLog = (event: string, type?: 'tour' | 'rental' | 'taxi' | 'airport' | 'system') => {
    const now = new Date();
    const time = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    // Auto-detect type if not provided
    let detectedType = type;
    if (!detectedType) {
      const ev = event.toLowerCase();
      if (ev.includes('tour') || ev.includes('wisata') || ev.includes('bromo') || ev.includes('katalog')) {
        detectedType = 'tour';
      } else if (ev.includes('rental') || ev.includes('sewa') || ev.includes('mobil') || ev.includes('fleet') || ev.includes('chauffeur')) {
        detectedType = 'rental';
      } else if (ev.includes('taxi') || ev.includes('taksi') || ev.includes('rute')) {
        detectedType = 'taxi';
      } else if (ev.includes('airport') || ev.includes('bandara') || ev.includes('jemput')) {
        detectedType = 'airport';
      } else {
        detectedType = 'system';
      }
    }

    const newLog = { time, event, type: detectedType };
    setLogs(prev => {
      const updated = [newLog, ...prev].slice(0, 100); // keep last 100 logs
      localStorage.setItem('smartjourney_logs', JSON.stringify(updated));
      return updated;
    });
  };

  const formatPrice = (usdPrice: number, idrPrice: number) => {
    if (currency === 'USD') {
      return `$${usdPrice}`;
    } else {
      // Format IDR smoothly (e.g. IDR 1.2M or full format)
      if (idrPrice >= 1000000) {
        return `IDR ${(idrPrice / 1000000).toFixed(1)}M`;
      }
      return `IDR ${idrPrice.toLocaleString('id-ID')}`;
    }
  };

  return (
    <AppContext.Provider
      value={{
        activePage,
        setPage,
        currency,
        setCurrency,
        isPrivacyOpen,
        setPrivacyOpen,
        isTermsOpen,
        setTermsOpen,
        bookings,
        addBooking,
        updateBookingStatus,
        formatPrice,
        tours,
        addTour,
        updateTour,
        deleteTour,
        schedules,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        logs,
        addLog,
        searchParams,
        setSearchParams,
        maxBookingsPerDay,
        setMaxBookingsPerDay
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
