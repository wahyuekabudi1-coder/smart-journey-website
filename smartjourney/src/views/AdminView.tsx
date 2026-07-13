import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { 
  LayoutDashboard, ClipboardList, Layers, Truck, MapPin, Globe, 
  Settings, ChevronLeft, ChevronRight, LogOut, Shield, Lock, 
  Compass, Briefcase, Users, Percent, Calendar, CheckSquare, 
  Sparkles, X, Menu, Search, Bell, Moon, Sun, User, LockKeyhole, 
  Mail, Phone, ChevronDown, CheckCircle2, AlertTriangle, FileText, 
  ArrowUpRight, BarChart3, Database, Save, Eye, EyeOff, Building, 
  FileCheck, ShieldCheck, Download, CalendarDays, RefreshCw, CreditCard, DollarSign,
  Plane, Plus, Trash2, Edit, Check, Copy, Clock, Image, Upload, ChevronUp, GripVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ItineraryFormItem {
  id: string;
  day: number;
  dayTitle: string;
  time: string;
  title: string;
  desc: string;
}

export default function AdminView() {
  const { 
    setPage, 
    bookings, 
    updateBookingStatus, 
    tours, 
    addTour, 
    updateTour, 
    deleteTour, 
    schedules, 
    addSchedule, 
    updateSchedule,
    deleteSchedule,
    formatPrice,
    currency,
    searchParams,
    setSearchParams,
    maxBookingsPerDay,
    setMaxBookingsPerDay
  } = useApp();

  // Theme State
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('sj_admin_theme');
    return saved !== 'light';
  });

  useEffect(() => {
    localStorage.setItem('sj_admin_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Authorization wall (consistent with original lock system)
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(() => {
    return localStorage.getItem('smartjourney_admin_unlocked') === 'true';
  });
  const [rolePasswordInput, setRolePasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Navigation States
  const [activeModule, setActiveModule] = useState<'dashboard' | 'tours' | 'airport' | 'taxi' | 'rental' | 'cms' | 'account'>('dashboard');
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'management' | 'schedule' | 'booking' | 'customer' | 'payment' | 'finance' | 'reports' | 'settings'>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Custom states for Tours Administration
  const [isTourFormOpen, setIsTourFormOpen] = useState(false);
  const [editingTour, setEditingTour] = useState<any>(null);
  const [tourForm, setTourForm] = useState({
    id: '',
    name: '',
    description: '',
    duration: '',
    startingPrice: 50,
    startingPriceIDR: 750000,
    image: '',
    category: 'Adventure' as 'Adventure' | 'Nature' | 'Culture' | 'City',
    highlights: '',
    itinerary: '',
    rating: 5.0,
    reviewCount: 0,
    includes: '',
    excludes: '',
    gallery: [] as string[],
    whatToBring: ''
  });

  // Interactive Itinerary State
  const [itineraryItems, setItineraryItems] = useState<ItineraryFormItem[]>([]);
  const [itineraryDayInput, setItineraryDayInput] = useState<number>(1);
  const [itineraryDayTitleInput, setItineraryDayTitleInput] = useState<string>('');
  const [itineraryTimeInput, setItineraryTimeInput] = useState<string>('');
  const [itineraryTitleInput, setItineraryTitleInput] = useState<string>('');
  const [itineraryDescInput, setItineraryDescInput] = useState<string>('');
  const [editingItineraryItemId, setEditingItineraryItemId] = useState<string | null>(null);

  const handleAddOrUpdateItineraryItem = () => {
    if (!itineraryTimeInput || !itineraryTitleInput) {
      triggerToast('Mohon masukkan jam dan judul kegiatan');
      return;
    }
    
    if (editingItineraryItemId) {
      // Update existing
      setItineraryItems(prev => prev.map(item => {
        if (item.id === editingItineraryItemId) {
          return {
            ...item,
            day: itineraryDayInput,
            dayTitle: itineraryDayTitleInput,
            time: itineraryTimeInput,
            title: itineraryTitleInput,
            desc: itineraryDescInput
          };
        }
        return item;
      }));
      setEditingItineraryItemId(null);
      triggerToast('Kegiatan diperbarui!');
    } else {
      // Add new
      const newItem: ItineraryFormItem = {
        id: `it-item-${Date.now()}-${Math.random()}`,
        day: itineraryDayInput,
        dayTitle: itineraryDayTitleInput,
        time: itineraryTimeInput,
        title: itineraryTitleInput,
        desc: itineraryDescInput
      };
      setItineraryItems(prev => [...prev, newItem]);
      triggerToast('Kegiatan ditambahkan ke itinerary!');
    }
    
    // Clear fields
    setItineraryTimeInput('');
    setItineraryTitleInput('');
    setItineraryDescInput('');
  };

  const handleEditItineraryItem = (item: ItineraryFormItem) => {
    setEditingItineraryItemId(item.id);
    setItineraryDayInput(item.day);
    setItineraryDayTitleInput(item.dayTitle);
    setItineraryTimeInput(item.time);
    setItineraryTitleInput(item.title);
    setItineraryDescInput(item.desc);
    triggerToast('Mengedit aktivitas. Ubah detail di formulir di atas.');
  };

  const handleDeleteItineraryItem = (id: string) => {
    setItineraryItems(prev => prev.filter(item => item.id !== id));
    if (editingItineraryItemId === id) {
      setEditingItineraryItemId(null);
      setItineraryTimeInput('');
      setItineraryTitleInput('');
      setItineraryDescInput('');
    }
    triggerToast('Kegiatan dihapus dari itinerary.');
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData('text/plain');
    if (!sourceId || sourceId === targetId) return;

    const sourceIdx = itineraryItems.findIndex(x => x.id === sourceId);
    const targetIdx = itineraryItems.findIndex(x => x.id === targetId);
    if (sourceIdx === -1 || targetIdx === -1) return;

    const updated = [...itineraryItems];
    const [moved] = updated.splice(sourceIdx, 1);
    updated.splice(targetIdx, 0, moved);
    setItineraryItems(updated);
    triggerToast('Urutan kegiatan diubah!');
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= itineraryItems.length) return;

    const updated = [...itineraryItems];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setItineraryItems(updated);
    triggerToast('Urutan kegiatan digeser!');
  };

  // Helper to parse tour.itinerary array to ItineraryFormItem[]
  const parseItineraryToForm = (itineraryArray: string[] | undefined): ItineraryFormItem[] => {
    if (!itineraryArray || itineraryArray.length === 0) return [];
    
    return itineraryArray.map((item, idx) => {
      if (item.startsWith('Day ') && item.includes('|')) {
        const parts = item.split('|').map(p => p.trim());
        const dayPart = parts[0];
        const time = parts[1] || '08:00';
        const title = parts[2] || '';
        const desc = parts[3] || '';
        
        const dayNumMatch = dayPart.match(/\d+/);
        const dayNum = dayNumMatch ? parseInt(dayNumMatch[0]) : 1;
        
        let dayTitle = '';
        if (dayPart.includes('-')) {
          dayTitle = dayPart.substring(dayPart.indexOf('-') + 1).trim();
        }
        
        return {
          id: `it-item-${idx}-${Date.now()}-${Math.random()}`,
          day: dayNum,
          dayTitle: dayTitle,
          time,
          title,
          desc
        };
      } else {
        // Old format: "08:00 - Description"
        const dividerIdx = item.indexOf('-');
        const time = dividerIdx !== -1 ? item.substring(0, dividerIdx).trim() : '08:00';
        const activity = dividerIdx !== -1 ? item.substring(dividerIdx + 1).trim() : item;
        return {
          id: `it-item-${idx}-${Date.now()}-${Math.random()}`,
          day: 1,
          dayTitle: 'Full Day Expedition',
          time,
          title: activity.split(',')[0].trim(),
          desc: activity
        };
      }
    });
  };

  const serializeItineraryFromForm = (items: ItineraryFormItem[]): string[] => {
    return items.map(item => {
      const dayLabel = item.dayTitle ? `Day ${item.day} - ${item.dayTitle}` : `Day ${item.day}`;
      return `${dayLabel} | ${item.time} | ${item.title} | ${item.desc}`;
    });
  };

  // Tour Form Sub-tabs, Upload Simulation and Departure Schedule States
  const [activeFormTab, setActiveFormTab] = useState<'general' | 'highlight' | 'itinerary' | 'includes' | 'schedules' | 'gallery'>('general');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [tourScheduleForm, setTourScheduleForm] = useState({
    date: '2026-07-25',
    type: 'peak' as 'peak' | 'blocked',
    surcharge: 0,
    note: 'Tarif Akhir Pekan / Surcharge'
  });

  // Custom states for Airport Transfer Administration
  const [airportRoutes, setAirportRoutes] = useState<any[]>(() => {
    const saved = localStorage.getItem('sj_airport_routes');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return [
      { id: 'ar-1', airport: 'SUB', city: 'Surabaya', priceUSD: 25, priceIDR: 380000, status: 'Published' },
      { id: 'ar-2', airport: 'DPS', city: 'Denpasar / Seminyak', priceUSD: 30, priceIDR: 450000, status: 'Published' },
      { id: 'ar-3', airport: 'YIA', city: 'Yogyakarta', priceUSD: 40, priceIDR: 600000, status: 'Published' },
      { id: 'ar-4', airport: 'CGK', city: 'Jakarta', priceUSD: 35, priceIDR: 530000, status: 'Published' },
      { id: 'ar-5', airport: 'SUB', city: 'Malang', priceUSD: 60, priceIDR: 910000, status: 'Published' },
      { id: 'ar-6', airport: 'SUB', city: 'Probolinggo (Bromo)', priceUSD: 60, priceIDR: 910000, status: 'Published' },
    ];
  });
  
  useEffect(() => {
    localStorage.setItem('sj_airport_routes', JSON.stringify(airportRoutes));
  }, [airportRoutes]);

  const [isAirportFormOpen, setIsAirportFormOpen] = useState(false);
  const [editingAirportRoute, setEditingAirportRoute] = useState<any>(null);
  const [airportForm, setAirportForm] = useState({
    id: '',
    airport: 'SUB',
    city: 'Surabaya',
    priceUSD: 25,
    priceIDR: 380000,
    status: 'Published'
  });

  // Schedule Creator States
  const [isScheduleFormOpen, setIsScheduleFormOpen] = useState(false);
  const [newScheduleForm, setNewScheduleForm] = useState({
    date: '',
    type: 'allocation', // 'allocation' | 'peak' | 'blocked'
    tourId: '',
    driver: '',
    vehicle: '',
    surcharge: 0,
    note: ''
  });
  
  // Calendar View Month Navigation (defaults to July 2026 matching system timelines)
  const [calendarYear, setCalendarYear] = useState(2026);
  const [calendarMonth, setCalendarMonth] = useState(6); // 0-indexed, 6 is July
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>('2026-07-12');
  
  // CMS View Tab
  const [activeCmsTab, setActiveCmsTab] = useState<'hero' | 'testimonials' | 'about' | 'contact'>('hero');

  // Account View Tab
  const [activeAccountTab, setActiveAccountTab] = useState<'profile' | 'password' | 'logout'>('profile');

  // UI Interactive States (Placeholders)
  const [searchQuery, setSearchQuery] = useState('');
  const [durationFilter, setDurationFilter] = useState<string | null>(null);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleAdminPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rolePasswordInput === 'sawahjaya2026') {
      setIsAdminUnlocked(true);
      localStorage.setItem('smartjourney_admin_unlocked', 'true');
      setPasswordError(false);
      triggerToast('Akses Admin Berhasil Dibuka');
    } else {
      setPasswordError(true);
    }
  };

  const handleLogout = () => {
    setIsAdminUnlocked(false);
    localStorage.removeItem('smartjourney_admin_unlocked');
    triggerToast('Anda telah keluar dari Portal Admin');
  };

  // Color theme helpers based on light/dark mode selection
  const theme = {
    bg: isDark ? 'bg-neutral-950 text-neutral-100' : 'bg-neutral-50 text-neutral-900',
    card: isDark ? 'bg-neutral-900/80 border-neutral-800' : 'bg-white border-neutral-200 shadow-sm',
    innerCard: isDark ? 'bg-neutral-950/60 border-neutral-850' : 'bg-neutral-50 border-neutral-150',
    sidebar: isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200 shadow-md',
    header: isDark ? 'bg-neutral-950/80 border-neutral-900/60' : 'bg-white/80 border-neutral-200/60',
    border: isDark ? 'border-neutral-800' : 'border-neutral-200',
    borderSubtle: isDark ? 'border-neutral-850' : 'border-neutral-150',
    textPrimary: isDark ? 'text-neutral-100' : 'text-neutral-900',
    textSecondary: isDark ? 'text-neutral-400' : 'text-neutral-500',
    textMuted: isDark ? 'text-neutral-600' : 'text-neutral-400',
    input: isDark ? 'bg-neutral-950/80 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900',
    hover: isDark ? 'hover:bg-neutral-800/60' : 'hover:bg-neutral-100',
    activeTab: 'bg-amber-500/10 text-amber-500 border-amber-500/30'
  };

  // Lockscreen View (Stage 1)
  if (!isAdminUnlocked) {
    return (
      <div className={`min-h-screen ${theme.bg} transition-colors duration-300 relative flex flex-col justify-between overflow-hidden font-sans`}>
        {/* Decorative Grid Gradients */}
        <div className="absolute top-10 left-10 w-96 h-96 bg-amber-500/[0.04] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500/[0.04] rounded-full blur-3xl pointer-events-none" />

        <header className={`border-b ${theme.border} py-6 px-8 flex items-center justify-between z-10 bg-transparent`}>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-neutral-950 font-black shadow-lg">
              <Shield className="h-5.5 w-5.5" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-widest font-mono">PT. SAWAH JAYA TRANS</h1>
              <span className="text-[10px] font-mono font-bold text-neutral-500">ADMIN GATEWAY</span>
            </div>
          </div>
          <button 
            onClick={() => setPage('home')}
            className={`flex items-center gap-2 border ${theme.border} ${theme.hover} transition-all text-xs font-bold px-4 py-2 rounded-xl cursor-pointer`}
          >
            <span>← Ke Website Utama</span>
          </button>
        </header>

        <main className="max-w-md w-full mx-auto px-6 py-12 space-y-8 z-10 flex-grow flex flex-col justify-center">
          <div className={`${theme.card} border rounded-3xl p-8 space-y-6 shadow-2xl relative`}>
            <div className="text-center space-y-2">
              <div className="mx-auto h-12 w-12 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="font-extrabold text-base uppercase tracking-wider font-mono">PORTAL ADMIN SKELETON</h3>
              <p className={`text-xs ${theme.textSecondary}`}>
                Akses satu pintu untuk arsitektur visual dasbor dan manajemen bisnis Sawah Jaya Trans.
              </p>
            </div>

            <form onSubmit={handleAdminPasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-neutral-500 tracking-wider">SANDI OPERASIONAL</label>
                  <span className="text-[9px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded font-mono">
                    Sandi: sawahjaya2026
                  </span>
                </div>
                
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    autoFocus
                    value={rolePasswordInput}
                    onChange={(e) => {
                      setRolePasswordInput(e.target.value);
                      setPasswordError(false);
                    }}
                    placeholder="Masukkan sandi..."
                    className={`w-full ${theme.input} rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-amber-500 font-mono tracking-widest text-center border`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-3.5 top-3 text-xs font-black ${theme.textSecondary} hover:text-amber-500 font-mono`}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>

                {passwordError && (
                  <p className="text-[11px] font-extrabold text-rose-500 text-center">
                    ⚠️ Sandi salah! Masukkan: sawahjaya2026
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs transition-all tracking-wider text-center cursor-pointer shadow-md uppercase font-mono"
              >
                MASUK KE ARCHITECTURE PREVIEW
              </button>
            </form>
          </div>
        </main>

        <footer className={`border-t ${theme.border} py-4 px-8 text-center text-[10px] text-neutral-600 font-mono`}>
          PT. Sawah Jaya Trans Sinergi © 2026 • Secure Architecture Hub • Phase 1 Core v1.1
        </footer>
      </div>
    );
  }

  // --- COMPONENT: STAT CARD ---
  const StatCard = ({ title, value, change, isPositive, label, icon: Icon }: any) => (
    <div className={`${theme.card} border rounded-2xl p-5 flex flex-col justify-between hover:scale-[1.01] transition-all duration-300`}>
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <span className={`text-[10px] font-black tracking-wider uppercase ${theme.textMuted}`}>{title}</span>
          <h4 className="text-2xl font-black font-mono tracking-tight">{value}</h4>
        </div>
        <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-neutral-850 border-dashed">
        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
          {isPositive ? '▲' : '▼'} {change}
        </span>
        <span className={`text-[10px] font-bold ${theme.textSecondary}`}>{label}</span>
      </div>
    </div>
  );

  const renderToursSubTabContent = () => {
    // Filter bookings for tours
    const tourBookings = bookings.filter(b => b.type === 'tour');
    
    // Filter schedules for tours
    const tourSchedules = schedules.filter(s => s.tourId || s.type === 'allocation');

    switch (activeSubTab) {
      case 'dashboard': {
        // Analytics
        const totalPackages = tours.length;
        const totalSalesUSD = tourBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        const totalSalesIDR = tourBookings.reduce((sum, b) => sum + (b.totalPriceIDR || 0), 0);
        const activeBookings = tourBookings.filter(b => b.status === 'Confirmed').length;
        
        return (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Header banner */}
            <div className={`${theme.innerCard} border rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
              <div className="space-y-1">
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500 flex items-center gap-2">
                  <Compass className="h-4.5 w-4.5 animate-spin-slow" />
                  ANALITIK DEPARTEMEN TOUR PACKAGES
                </h3>
                <p className={`text-xs ${theme.textSecondary}`}>
                  Tinjauan metrik konversi pesanan paket wisata Bali, volume penawaran aktif, dan rating kepuasan wisatawan.
                </p>
              </div>
              <span className="text-[10px] font-mono font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full">
                DIVISI: SJT_TOURS_WISATA
              </span>
            </div>

            {/* Tour Specific Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Paket Aktif" value={`${totalPackages} Paket`} change="+1 Paket baru" isPositive={true} label="Bulan ini" icon={Layers} />
              <StatCard title="Total Penjualan Wisata" value={currency === 'USD' ? `$${totalSalesUSD}` : `IDR ${(totalSalesIDR / 1000000).toFixed(1)}M`} change="+15.4%" isPositive={true} label="vs bulan lalu" icon={BarChart3} />
              <StatCard title="Booking Aktif" value={`${activeBookings} Trip`} change="Sesuai kuota" isPositive={true} label="Dalam antrean" icon={ClipboardList} />
              <StatCard title="Kepuasan Tamu" value="⭐ 4.93" change="99%" isPositive={true} label="Tingkat Rekomendasi" icon={Sparkles} />
            </div>

            {/* Beautiful visual layout of Tours performance */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Category distribution */}
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                  Distribusi Kategori Tur
                </h4>
                <div className="space-y-3.5 pt-2">
                  {['Adventure', 'Nature', 'Culture', 'City'].map((cat) => {
                    const count = tours.filter(t => t.category === cat).length;
                    const pct = tours.length ? Math.round((count / tours.length) * 100) : 0;
                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-extrabold">{cat}</span>
                          <span className={`text-[10px] font-mono font-bold ${theme.textSecondary}`}>{count} Tour ({pct}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-neutral-850 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Popular tour listings */}
              <div className={`lg:col-span-2 ${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                  Katalog Terpopuler (Rating Tertinggi)
                </h4>
                <div className="space-y-3 pt-2">
                  {tours.slice(0, 4).map((tour, idx) => (
                    <div key={tour.id} className={`flex items-center justify-between p-3 rounded-xl ${theme.innerCard} border`}>
                      <div className="flex items-center gap-3">
                        <img src={tour.image} alt={tour.name} className="h-10 w-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                        <div className="text-left">
                          <h5 className="text-xs font-extrabold">{tour.name}</h5>
                          <span className={`text-[10px] ${theme.textSecondary} font-mono`}>{tour.duration} • {tour.category}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-black text-emerald-500 block">
                          {formatPrice(tour.startingPrice, tour.startingPriceIDR)}
                        </span>
                        <span className="text-[10px] text-amber-500 font-bold">⭐ {tour.rating} ({tour.reviewCount} ulasan)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'management': {
        // Filter based on durationFilter
        const filteredTours = durationFilter
          ? tours.filter(tour => tour.duration === durationFilter)
          : tours;

        if (isTourFormOpen) {
          const linkedSchedules = schedules.filter(s => s.tourId === tourForm.id);

          const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (!files) return;
            processUploadedFiles(files);
          };

          const processUploadedFiles = (files: FileList) => {
            if (isUploading) return;
            setIsUploading(true);
            setUploadProgress(0);
            
            const fileArray = Array.from(files);
            let loadedCount = 0;
            const newBase64s: string[] = [];

            if (fileArray.length === 0) {
              setIsUploading(false);
              return;
            }

            fileArray.forEach((file) => {
              const reader = new FileReader();
              reader.onload = (event) => {
                if (event.target?.result && typeof event.target.result === 'string') {
                  newBase64s.push(event.target.result);
                }
                loadedCount++;
                setUploadProgress(Math.round((loadedCount / fileArray.length) * 100));
                
                if (loadedCount === fileArray.length) {
                  setIsUploading(false);
                  const currentGallery = tourForm.gallery || [];
                  const updatedGallery = [...currentGallery, ...newBase64s];
                  const firstImage = tourForm.image || newBase64s[0] || '';
                  setTourForm(prev => ({
                    ...prev,
                    gallery: updatedGallery,
                    image: firstImage
                  }));
                  triggerToast(`Berhasil mengunggah ${newBase64s.length} foto ke galeri!`);
                }
              };
              reader.onerror = () => {
                loadedCount++;
                if (loadedCount === fileArray.length) {
                  setIsUploading(false);
                }
              };
              reader.readAsDataURL(file);
            });
          };

          const handleSimulatedUpload = () => {
            const fileInput = document.getElementById('tour-gallery-file');
            if (fileInput) {
              fileInput.click();
            }
          };

          return (
            <div className="space-y-6 animate-fade-in text-left">
              {/* Back navigation & breadcrumb header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-800 pb-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 mb-1">
                    <span>KATALOG &amp; PAKET WISATA</span>
                    <span className="text-neutral-600">/</span>
                    <span className="text-amber-500 font-extrabold">{editingTour ? 'EDIT DATA PAKET' : 'BUAT PAKET BARU'}</span>
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-tight font-mono text-neutral-100 flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-amber-500" />
                    <span>{editingTour ? `WORKSPACE: ${editingTour.name}` : 'BUAT PAKET WISATA BARU'}</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Workspace profesional OTA untuk mengelola detail konten, harga penawaran, foto sampul, inklusi paket, serta alokasi jadwal armada.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsTourFormOpen(false);
                    setEditingTour(null);
                  }}
                  className={`px-4 py-2.5 rounded-xl border ${theme.border} ${theme.hover} text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer text-white`}
                >
                  <ChevronDown className="h-4 w-4 rotate-90 shrink-0" />
                  <span>Tutup Workspace</span>
                </button>
              </div>

              {/* Form Navigation Tabs */}
              <div className="flex flex-wrap gap-1 border-b border-neutral-800 pb-px">
                {[
                  { id: 'general', name: '1. Deskripsi', icon: FileText },
                  { id: 'highlight', name: '2. Highlight', icon: Sparkles },
                  { id: 'itinerary', name: '3. Itinerary', icon: Compass },
                  { id: 'includes', name: '4. Included & Excluded', icon: CheckCircle2 },
                  { id: 'gallery', name: '5. Gallery', icon: Image }
                ].map((tab) => {
                  const IconComp = tab.icon;
                  const isActive = activeFormTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFormTab(tab.id as any)}
                      className={`px-4 py-3 border-b-2 font-mono text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        isActive 
                          ? 'border-amber-500 text-amber-500 bg-amber-500/5' 
                          : 'border-transparent text-neutral-400 hover:text-neutral-200'
                      }`}
                    >
                      <IconComp className={`h-4 w-4 ${isActive ? 'text-amber-500' : 'text-neutral-500'}`} />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Two Column Layout for Full Workspace Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsedHighlights = tourForm.highlights.split(',').map(h => h.trim()).filter(Boolean);
                  
                  // Serialize itineraryItems or fall back to manual textarea
                  const parsedItinerary = itineraryItems.length > 0 
                    ? serializeItineraryFromForm(itineraryItems)
                    : tourForm.itinerary.split('\n').map(i => i.trim()).filter(Boolean);
                    
                  const parsedIncludes = tourForm.includes.split('\n').map(i => i.trim()).filter(Boolean);
                  const parsedExcludes = tourForm.excludes.split('\n').map(ex => ex.trim()).filter(Boolean);
                  const parsedWhatToBring = tourForm.whatToBring.split('\n').map(w => w.trim()).filter(Boolean);
                  
                  const finalTour = {
                    ...tourForm,
                    highlights: parsedHighlights,
                    itinerary: parsedItinerary,
                    includes: parsedIncludes,
                    excludes: parsedExcludes,
                    whatToBring: parsedWhatToBring
                  };

                  if (editingTour) {
                    updateTour(finalTour as any);
                    triggerToast('Paket tour berhasil diperbarui');
                  } else {
                    addTour(finalTour as any);
                    triggerToast('Paket tour baru berhasil dipublikasi');
                  }
                  setIsTourFormOpen(false);
                  setEditingTour(null);
                }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* Left Column: Form Controls (8 cols on large screens) */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* TAB 1: GENERAL INFO */}
                  {activeFormTab === 'general' && (
                    <div className="space-y-6 animate-fade-in">
                      <div className={`${theme.card} border rounded-2xl p-6 space-y-5 shadow-sm`}>
                        <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-3 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span>Informasi Dasar &amp; Tarif Penawaran</span>
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">ID Paket (Satu kata, tanpa spasi)</label>
                            <input 
                              type="text" 
                              required
                              disabled={!!editingTour}
                              value={tourForm.id}
                              onChange={(e) => setTourForm({ ...tourForm, id: e.target.value })}
                              placeholder="Contoh: bromo-sunrise" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 font-mono text-white ${editingTour ? 'opacity-50 cursor-not-allowed bg-neutral-900/50' : ''}`} 
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Kategori Wisata</label>
                            <select 
                              value={tourForm.category}
                              onChange={(e) => setTourForm({ ...tourForm, category: e.target.value as any })}
                              className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 bg-neutral-900 text-white`}
                            >
                              <option value="Adventure">Adventure (Petualangan)</option>
                              <option value="Nature">Nature (Alam bebas)</option>
                              <option value="Culture">Culture (Budaya/Sejarah)</option>
                              <option value="City">City (Wisata Kota)</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Nama Lengkap Paket Wisata</label>
                          <input 
                            type="text" 
                            required
                            value={tourForm.name}
                            onChange={(e) => setTourForm({ ...tourForm, name: e.target.value })}
                            placeholder="Contoh: Paket Sunrise Bromo Penanjakan Premium" 
                            className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 font-semibold text-white`} 
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Deskripsi Lengkap / Penjelasan Paket</label>
                          <textarea 
                            rows={8}
                            required
                            value={tourForm.description}
                            onChange={(e) => setTourForm({ ...tourForm, description: e.target.value })}
                            placeholder="Berikan penjelasan yang memikat mengenai petualangan ini..." 
                            className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 leading-relaxed text-white`} 
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Durasi Waktu</label>
                            <input 
                              type="text" 
                              required
                              value={tourForm.duration}
                              onChange={(e) => setTourForm({ ...tourForm, duration: e.target.value })}
                              placeholder="⏱️ Contoh: 12 Jam / 3 Hari" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 text-white`} 
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Harga Dasar ($ USD)</label>
                            <input 
                              type="number" 
                              required
                              value={tourForm.startingPrice}
                              onChange={(e) => setTourForm({ ...tourForm, startingPrice: Number(e.target.value) })}
                              placeholder="$ USD" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 font-mono text-white`} 
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Harga Dasar (Rp IDR)</label>
                            <input 
                              type="number" 
                              required
                              value={tourForm.startingPriceIDR}
                              onChange={(e) => setTourForm({ ...tourForm, startingPriceIDR: Number(e.target.value) })}
                              placeholder="Rp IDR" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 font-mono text-white`} 
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: HIGHLIGHTS */}
                  {activeFormTab === 'highlight' && (
                    <div className="space-y-6 animate-fade-in">
                      <div className={`${theme.card} border rounded-2xl p-6 space-y-5 shadow-sm`}>
                        <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-3 flex items-center gap-2">
                          <Sparkles className="h-4 w-4" />
                          <span>Sorotan Utama &amp; Perlengkapan (What to Bring)</span>
                        </h4>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                            Sorotan Wisata (Highlights)
                          </label>
                          <span className="text-[10px] text-neutral-500 block">Pisahkan setiap sorotan dengan tanda koma (,) agar terformat otomatis</span>
                          <textarea 
                            rows={5}
                            value={tourForm.highlights}
                            onChange={(e) => setTourForm({ ...tourForm, highlights: e.target.value })}
                            placeholder="Contoh: Jeep Premium 4x4, Tiket Masuk Taman Nasional, Sarapan Hangat Kastil, Dokumentasi Profesional" 
                            className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 leading-relaxed text-white`} 
                          />
                        </div>

                        <div className="space-y-2 border-t border-neutral-800/60 pt-4">
                          <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                            Perlengkapan yang Harus Dibawa (What to Bring)
                          </label>
                          <span className="text-[10px] text-neutral-500 block">Tuliskan barang atau perlengkapan yang direkomendasikan untuk dibawa, satu item per baris</span>
                          <textarea 
                            rows={6}
                            value={tourForm.whatToBring}
                            onChange={(e) => setTourForm({ ...tourForm, whatToBring: e.target.value })}
                            placeholder="Contoh:&#10;Pakaian hangat &amp; Jaket tebal&#10;Sepatu gunung / trekking antiselip&#10;Kacamata hitam &amp; Tabir surya&#10;Masker respirator (rekomendasi untuk Ijen)&#10;Kamera / Handphone untuk dokumentasi" 
                            className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 leading-relaxed text-white`} 
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: ITINERARY */}
                  {activeFormTab === 'itinerary' && (
                    <div className="space-y-6 animate-fade-in">
                      {/* Itinerary Add/Edit Form */}
                      <div id="itinerary-form-editor" className={`${theme.card} border rounded-2xl p-6 space-y-4 shadow-sm`}>
                        <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-3 flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          <span>{editingItineraryItemId ? 'Edit Aktivitas Itinerary' : 'Tambah Aktivitas Itinerary Baru'}</span>
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Hari Ke (Day)</label>
                            <input 
                              type="number" 
                              min={1}
                              value={itineraryDayInput}
                              onChange={(e) => setItineraryDayInput(Math.max(1, parseInt(e.target.value) || 1))}
                              className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 font-mono text-white text-xs`}
                            />
                          </div>

                          <div className="space-y-1.5 md:col-span-2">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Judul Hari (Opsional)</label>
                            <input 
                              type="text" 
                              value={itineraryDayTitleInput}
                              onChange={(e) => setItineraryDayTitleInput(e.target.value)}
                              placeholder="Contoh: Menikmati Golden Sunrise & Lautan Pasir" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 text-white text-xs`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Jam / Waktu (Hour)</label>
                            <input 
                              type="text" 
                              value={itineraryTimeInput}
                              onChange={(e) => setItineraryTimeInput(e.target.value)}
                              placeholder="Contoh: 03:30 - 06:00 atau 08:00" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 font-mono text-white text-xs`}
                            />
                          </div>

                          <div className="space-y-1.5 md:col-span-2">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Nama Aktivitas / Kegiatan</label>
                            <input 
                              type="text" 
                              value={itineraryTitleInput}
                              onChange={(e) => setItineraryTitleInput(e.target.value)}
                              placeholder="Contoh: Berburu Golden Sunrise" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 text-white text-xs font-bold`}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Penjelasan Detail Kegiatan</label>
                          <textarea 
                            rows={3}
                            value={itineraryDescInput}
                            onChange={(e) => setItineraryDescInput(e.target.value)}
                            placeholder="Tulis penjelasan rincian jalannya aktivitas ini..." 
                            className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 leading-relaxed text-white text-xs`}
                          />
                        </div>

                        <div className="flex justify-end gap-2.5 pt-2">
                          {editingItineraryItemId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItineraryItemId(null);
                                setItineraryTimeInput('');
                                setItineraryTitleInput('');
                                setItineraryDescInput('');
                              }}
                              className="px-3 py-2 rounded-xl border border-neutral-700 bg-transparent text-neutral-300 hover:text-white hover:bg-neutral-800 text-xs font-bold transition-all cursor-pointer"
                            >
                              Batal Edit
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleAddOrUpdateItineraryItem}
                            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-black transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                            <span>{editingItineraryItemId ? 'Perbarui Aktivitas' : 'Tambah ke Itinerary'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Displaying interactive list & Drag-Drop area */}
                      <div className={`${theme.card} border rounded-2xl p-6 space-y-4 shadow-sm`}>
                        <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
                          <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 flex items-center gap-2">
                            <Compass className="h-4 w-4" />
                            <span>Daftar Agenda Rencana Perjalanan ({itineraryItems.length} Aktivitas)</span>
                          </h4>
                          <span className="text-[10px] text-neutral-500 font-mono">Seret / Drag item untuk merubah urutan</span>
                        </div>

                        {itineraryItems.length === 0 ? (
                          <div className="text-center py-10 text-neutral-500 space-y-2">
                            <Compass className="h-10 w-10 text-neutral-600 mx-auto animate-pulse" />
                            <p className="text-xs font-bold">Belum ada item itinerary yang dibuat.</p>
                            <p className="text-[11px] text-neutral-600 max-w-md mx-auto">Isi formulir di atas untuk menentukan hari, jam, judul aktivitas, serta penjelasannya lalu klik "Tambah ke Itinerary".</p>
                          </div>
                        ) : (
                          <div className="space-y-6">
                            {/* Grouping itineraryItems by Day */}
                            {(Array.from(new Set(itineraryItems.map(item => item.day))) as number[]).sort((a, b) => a - b).map(dayNum => {
                              const dayItems = itineraryItems.filter(item => item.day === dayNum);
                              const dayTitle = dayItems[0]?.dayTitle || `Agenda Hari Ke-${dayNum}`;
                              
                              return (
                                <div key={dayNum} className="space-y-3">
                                  {/* Day Banner */}
                                  <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-xl px-4 py-2.5 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <span className="bg-amber-500 text-neutral-950 font-mono font-black text-[10px] px-2.5 py-0.5 rounded uppercase tracking-wider">HARI {dayNum}</span>
                                      <span className="text-xs font-black text-neutral-200">{dayTitle}</span>
                                    </div>
                                    <span className="text-[10px] text-neutral-500 font-bold font-mono">{dayItems.length} Kegiatan</span>
                                  </div>

                                  {/* Day Activities List */}
                                  <div className="space-y-2.5 pl-3 border-l-2 border-amber-500/20 ml-4">
                                    {dayItems.map((item) => {
                                      const globalIndex = itineraryItems.findIndex(x => x.id === item.id);
                                      return (
                                        <div 
                                          key={item.id}
                                          draggable={true}
                                          onDragStart={(e) => handleDragStart(e, item.id)}
                                          onDragOver={(e) => e.preventDefault()}
                                          onDrop={(e) => handleDrop(e, item.id)}
                                          className={`group relative flex items-start gap-3 bg-neutral-900/30 hover:bg-neutral-900/65 border border-neutral-800/50 hover:border-amber-500/25 p-3.5 rounded-xl transition-all cursor-grab active:cursor-grabbing ${editingItineraryItemId === item.id ? 'border-amber-500 ring-1 ring-amber-500/20 bg-amber-500/5' : ''}`}
                                        >
                                          {/* Drag handle icon */}
                                          <div className="text-neutral-600 hover:text-neutral-400 cursor-grab shrink-0 mt-0.5" title="Seret untuk memindahkan">
                                            <GripVertical className="h-4 w-4" />
                                          </div>

                                          {/* Activity detail */}
                                          <div className="flex-1 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <span className="font-mono text-[10px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/15">
                                                ⏱️ {item.time}
                                              </span>
                                              <h5 className="text-xs font-black text-neutral-100">{item.title}</h5>
                                            </div>
                                            <p className="text-[11px] text-neutral-400 leading-relaxed font-semibold">
                                              {item.desc}
                                            </p>
                                          </div>

                                          {/* Quick Actions */}
                                          <div className="flex items-center gap-1.5 shrink-0 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                            {/* Move Up */}
                                            <button
                                              type="button"
                                              disabled={globalIndex === 0}
                                              onClick={() => moveItem(globalIndex, 'up')}
                                              className={`p-1.5 rounded-lg border border-neutral-800 hover:border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-white transition-all cursor-pointer ${globalIndex === 0 ? 'opacity-30 cursor-not-allowed' : ''}`}
                                              title="Geser ke Atas"
                                            >
                                              <ChevronUp className="h-3 w-3" />
                                            </button>

                                            {/* Move Down */}
                                            <button
                                              type="button"
                                              disabled={globalIndex === itineraryItems.length - 1}
                                              onClick={() => moveItem(globalIndex, 'down')}
                                              className={`p-1.5 rounded-lg border border-neutral-800 hover:border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-white transition-all cursor-pointer ${globalIndex === itineraryItems.length - 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
                                              title="Geser ke Bawah"
                                            >
                                              <ChevronDown className="h-3 w-3" />
                                            </button>

                                            {/* Edit */}
                                            <button
                                              type="button"
                                              onClick={() => handleEditItineraryItem(item)}
                                              className="p-1.5 rounded-lg border border-neutral-850 hover:border-amber-500/20 bg-neutral-950 text-amber-500 hover:bg-amber-500 hover:text-neutral-950 transition-all cursor-pointer"
                                              title="Edit Aktivitas"
                                            >
                                              <Edit className="h-3.5 w-3.5" />
                                            </button>

                                            {/* Delete */}
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteItineraryItem(item.id)}
                                              className="p-1.5 rounded-lg border border-neutral-850 hover:border-red-500/20 bg-neutral-950 text-red-400 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                                              title="Hapus"
                                            >
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 6: GALLERY */}
                  {activeFormTab === 'gallery' && (
                    <div className="space-y-6 animate-fade-in">
                      {/* Photo Sampul & Gallery Manager */}
                      <div className={`${theme.card} border rounded-2xl p-6 space-y-5 shadow-sm`}>
                        <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-3 flex items-center gap-2">
                          <Image className="h-4 w-4 text-amber-500" />
                          <span>Galeri Foto &amp; Media Kreatif</span>
                        </h4>

                        <p className={`text-xs ${theme.textSecondary}`}>
                          Unggah beberapa foto sekaligus untuk dijadikan galeri paket wisata. Pilih gambar untuk dijadikan cover utama, atau drag &amp; drop file dari komputer Anda.
                        </p>

                        {/* Hidden native input */}
                        <input 
                          type="file" 
                          id="tour-gallery-file" 
                          multiple 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handleFileChange} 
                        />

                        {/* Interactive Drag & Drop Area */}
                        <div 
                          onClick={handleSimulatedUpload}
                          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            if (e.dataTransfer.files) {
                              processUploadedFiles(e.dataTransfer.files);
                            }
                          }}
                          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                            isDragging 
                              ? 'border-amber-500 bg-amber-500/10' 
                              : 'border-neutral-700 hover:border-amber-500 hover:bg-neutral-900/60'
                          }`}
                        >
                          {isUploading ? (
                            <div className="space-y-3">
                              <RefreshCw className="h-8 w-8 text-amber-500 animate-spin mx-auto" />
                              <div className="text-xs font-bold text-neutral-200">Memproses file gambar...</div>
                              <div className="w-48 bg-neutral-800 h-2 rounded-full overflow-hidden mx-auto">
                                <div className="bg-amber-500 h-full transition-all duration-100" style={{ width: `${uploadProgress}%` }}></div>
                              </div>
                              <span className="text-[10px] font-mono text-neutral-400">{uploadProgress}% Selesai</span>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="h-10 w-10 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto">
                                <Upload className="h-5 w-5" />
                              </div>
                              <div className="text-xs font-bold text-neutral-200">Drag &amp; Drop Beberapa Foto di Sini, atau <span className="text-amber-500 underline">Pilih File Kami</span></div>
                              <p className="text-[10px] text-neutral-500">Pilih beberapa file foto langsung dari galeri lokal Anda</p>
                            </div>
                          )}
                        </div>

                         {/* Dynamic Gallery Grid (from uploaded file list) */}
                        {tourForm.gallery && tourForm.gallery.length > 0 && (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">Foto Galeri Terunggah ({tourForm.gallery.length}):</span>
                              <span className="text-[9px] text-amber-500 font-bold font-mono uppercase tracking-wider">Slide 1 otomatis menjadi Thumbnail</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {tourForm.gallery.map((imgUrl, idx) => {
                                const isCover = idx === 0;
                                return (
                                  <div 
                                    key={idx} 
                                    className={`group relative aspect-[4/3] rounded-xl overflow-hidden border transition-all ${
                                      isCover ? 'border-amber-500 ring-2 ring-amber-500/25' : 'border-neutral-800'
                                    }`}
                                  >
                                    <img 
                                      src={imgUrl} 
                                      alt={`Gallery image ${idx + 1}`} 
                                      className="w-full h-full object-cover" 
                                    />
                                    
                                    {/* Badges / Overlay */}
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col justify-between p-2 transition-opacity">
                                      <div className="flex justify-between items-center">
                                        <div className="flex gap-1">
                                          {/* Move Left */}
                                          <button
                                            type="button"
                                            disabled={idx === 0}
                                            onClick={() => {
                                              if (idx === 0) return;
                                              const newGallery = [...tourForm.gallery];
                                              const temp = newGallery[idx];
                                              newGallery[idx] = newGallery[idx - 1];
                                              newGallery[idx - 1] = temp;
                                              setTourForm({
                                                ...tourForm,
                                                gallery: newGallery,
                                                image: newGallery[0] || ''
                                              });
                                              triggerToast('Posisi gambar digeser ke kiri');
                                            }}
                                            className={`p-1 rounded bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors cursor-pointer ${
                                              idx === 0 ? 'opacity-30 cursor-not-allowed' : ''
                                            }`}
                                            title="Geser Kiri (Jadikan Thumbnail)"
                                          >
                                            <ChevronLeft className="h-3 w-3" />
                                          </button>

                                          {/* Move Right */}
                                          <button
                                            type="button"
                                            disabled={idx === tourForm.gallery.length - 1}
                                            onClick={() => {
                                              if (idx === tourForm.gallery.length - 1) return;
                                              const newGallery = [...tourForm.gallery];
                                              const temp = newGallery[idx];
                                              newGallery[idx] = newGallery[idx + 1];
                                              newGallery[idx + 1] = temp;
                                              setTourForm({
                                                ...tourForm,
                                                gallery: newGallery,
                                                image: newGallery[0] || ''
                                              });
                                              triggerToast('Posisi gambar digeser ke kanan');
                                            }}
                                            className={`p-1 rounded bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors cursor-pointer ${
                                              idx === tourForm.gallery.length - 1 ? 'opacity-30 cursor-not-allowed' : ''
                                            }`}
                                            title="Geser Kanan"
                                          >
                                            <ChevronRight className="h-3 w-3" />
                                          </button>
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updated = tourForm.gallery.filter((_, i) => i !== idx);
                                            const newCover = updated[0] || '';
                                            setTourForm({ ...tourForm, gallery: updated, image: newCover });
                                            triggerToast('Foto dihapus dari galeri');
                                          }}
                                          className="p-1 rounded bg-red-500/80 hover:bg-red-500 text-white cursor-pointer"
                                          title="Hapus Foto"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </button>
                                      </div>
                                      <span className="text-[8px] text-neutral-400 font-mono">Slide #{idx + 1}</span>
                                    </div>

                                    {isCover && (
                                      <div className="absolute top-1.5 left-1.5 bg-amber-500 text-neutral-950 font-black font-mono text-[7px] uppercase tracking-widest px-1.5 py-0.5 rounded shadow">
                                        Thumbnail (Cover)
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Presets Quick Picker */}
                        <div className="space-y-2.5">
                          <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">Gunakan Preset Foto SmartJourney Premium:</span>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {[
                              { name: 'Gunung Bromo', url: 'https://images.unsplash.com/photo-1604999333679-b86d54738315?auto=format&fit=crop&w=300&q=80' },
                              { name: 'Kawah Ijen', url: 'https://images.unsplash.com/photo-1531315630201-bb15abeb1653?auto=format&fit=crop&w=300&q=80' },
                              { name: 'Air Terjun Sewu', url: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=300&q=80' },
                              { name: 'Malang Heritage', url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=300&q=80' },
                              { name: 'Pesisir Bali', url: 'https://images.unsplash.com/photo-1537953391648-762265ef7621?auto=format&fit=crop&w=300&q=80' }
                            ].map((preset, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  const currentGallery = tourForm.gallery || [];
                                  const updatedGallery = currentGallery.includes(preset.url) ? currentGallery : [...currentGallery, preset.url];
                                  setTourForm({ ...tourForm, image: preset.url, gallery: updatedGallery });
                                  triggerToast(`Menggunakan foto preset: ${preset.name}`);
                                }}
                                className={`group relative aspect-[4/3] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                                  tourForm.image === preset.url ? 'border-amber-500 ring-2 ring-amber-500/25' : 'border-neutral-800'
                                }`}
                              >
                                <img src={preset.url} alt={preset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[9px] font-bold text-white transition-opacity">
                                  Gunakan
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: INCLUSIONS & EXCLUSIONS */}
                  {activeFormTab === 'includes' && (
                    <div className="space-y-6 animate-fade-in">
                      <div className={`${theme.card} border rounded-2xl p-6 space-y-5 shadow-sm`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-3">
                          <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Inklusi &amp; Eksklusi (Include &amp; Exclude)</span>
                          </h4>
                          {/* Injector presets */}
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-mono text-neutral-400 font-bold">TEMPLATE CEPAT:</span>
                            <button
                              type="button"
                              onClick={() => {
                                setTourForm({
                                  ...tourForm,
                                  includes: 'Tiket Masuk Wisata Resmi\nTransportasi Privat AC Premium\nBBM & Biaya Tol\nDriver Profesional Berpengalaman\nAir Mineral Dingin Selama Perjalanan\nMasker Gas Respirator Steril (Khusus Ijen)\nPemandu Lokal Berlisensi',
                                  excludes: 'Pengeluaran Pribadi & Belanja Oleh-Oleh\nMakan & Minum di Luar Paket\nUang Tip Sukarela (Driver & Pemandu)\nSewa Kuda di Lautan Pasir (Opsional)'
                                });
                                triggerToast('Template Bromo-Ijen disuntikkan!');
                              }}
                              className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-bold text-neutral-200 cursor-pointer"
                            >
                              Standard
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTourForm({
                                  ...tourForm,
                                  includes: 'Tiket Penerbangan PP Pariwisata\nHotel Bintang 5 Deluxe (Room Only)\nTransportasi Toyota Alphard Privat\nBBM, Tol, & Parkir VIP\nAll-Inclusive Meals (Breakfast, Lunch, Dinner)\nFotografer Profesional & Drone Footage\nVIP Priority Access Gates',
                                  excludes: 'Keperluan Belanja Pribadi\nLayanan Laundry Hotel & Minibar\nTip Eksklusif Kru & Pemandu Utama'
                                });
                                triggerToast('Template All-Inclusive disuntikkan!');
                              }}
                              className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-neutral-950 text-[10px] font-bold cursor-pointer"
                            >
                              Luxury VIP
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block">Harga Sudah Termasuk (Inclusions)</label>
                            <span className="text-[10px] text-neutral-500 block">Tuliskan satu item per baris (tekan Enter untuk baris baru)</span>
                            <textarea 
                              rows={8}
                              value={tourForm.includes}
                              onChange={(e) => setTourForm({ ...tourForm, includes: e.target.value })}
                              placeholder="Contoh:&#10;Tiket Masuk Wisata Resmi&#10;Transportasi AC Mewah&#10;Sopir Berpengalaman" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 leading-relaxed text-white text-xs`} 
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-red-400 uppercase tracking-wider block">Tidak Termasuk (Exclusions)</label>
                            <span className="text-[10px] text-neutral-500 block">Tuliskan satu item per baris (tekan Enter untuk baris baru)</span>
                            <textarea 
                              rows={8}
                              value={tourForm.excludes}
                              onChange={(e) => setTourForm({ ...tourForm, excludes: e.target.value })}
                              placeholder="Contoh:&#10;Belanja Oleh-oleh Pribadi&#10;Sewa Kuda di Bromo&#10;Tip untuk Driver &amp; Guide" 
                              className={`w-full ${theme.input} border rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 leading-relaxed text-white text-xs`} 
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: SCHEDULES & FLEET ALLOCATION */}
                  {activeFormTab === 'schedules' && (
                    <div className="space-y-6 animate-fade-in">
                      
                      {/* Form to add departure schedule rule for this tour directly! */}
                      <div className={`${theme.card} border rounded-2xl p-6 space-y-5 shadow-sm`}>
                        <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-3 flex items-center gap-2">
                          <CalendarDays className="h-4 w-4" />
                          <span>Buat Aturan Jadwal Keberangkatan</span>
                        </h4>
                        
                        <div className="text-[11px] text-neutral-400 leading-relaxed">
                          Atur aturan khusus tanggal keberangkatan paket <strong className="text-white">"{tourForm.name || 'Paket Ini'}"</strong>. Anda bisa menutup ketersediaan tanggal keberangkatan (Blocked Date) atau menambahkan tarif ekstra (surcharge) untuk peak season.
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Tanggal Keberangkatan</label>
                            <input 
                              type="date"
                              value={tourScheduleForm.date}
                              onChange={(e) => setTourScheduleForm({ ...tourScheduleForm, date: e.target.value })}
                              className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 text-white font-mono text-xs`}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Tipe Aturan</label>
                            <select
                              value={tourScheduleForm.type}
                              onChange={(e) => setTourScheduleForm({ ...tourScheduleForm, type: e.target.value as any })}
                              className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 bg-neutral-900 text-white text-xs`}
                            >
                              <option value="peak">Peak Season (Tarif Tambahan Musim Ramai)</option>
                              <option value="blocked">Blocked Date (Tanggal Ditutup / Sold Out)</option>
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider font-mono">Tarif Surcharge Akhir Pekan ({currency === 'IDR' ? 'Rp IDR' : '$'})</label>
                            <input 
                              type="number"
                              value={tourScheduleForm.surcharge}
                              onChange={(e) => setTourScheduleForm({ ...tourScheduleForm, surcharge: Number(e.target.value) })}
                              placeholder="0 untuk regular"
                              className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 text-white font-mono text-xs`}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Catatan Keberangkatan</label>
                          <input 
                            type="text"
                            value={tourScheduleForm.note}
                            onChange={(e) => setTourScheduleForm({ ...tourScheduleForm, note: e.target.value })}
                            placeholder="Catatan tambahan seperti libur nasional, musim hujan, dll..."
                            className={`w-full ${theme.input} border rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 text-white text-xs`}
                          />
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              const scheduleData = {
                                date: tourScheduleForm.date,
                                type: tourScheduleForm.type,
                                tourId: tourForm.id || 'custom-tour',
                                surcharge: tourScheduleForm.surcharge,
                                note: tourScheduleForm.note
                              };
                              addSchedule(scheduleData);
                              triggerToast(`Berhasil menjadwalkan aturan keberangkatan baru tanggal ${tourScheduleForm.date}!`);
                            }}
                            className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-4 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Terbitkan Aturan Jadwal</span>
                          </button>
                        </div>
                      </div>

                      {/* Display Table of linked departure schedules */}
                      <div className={`${theme.card} border rounded-2xl p-6 space-y-4 shadow-sm`}>
                        <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-3 flex items-center gap-2">
                          <Layers className="h-4 w-4" />
                          <span>Daftar Aturan Keberangkatan ({linkedSchedules.length})</span>
                        </h4>

                        {linkedSchedules.length === 0 ? (
                          <div className="text-center py-10 space-y-3 bg-neutral-900/20 border border-dashed border-neutral-800 rounded-xl">
                            <Calendar className="h-8 w-8 text-neutral-600 mx-auto" />
                            <div className="text-xs font-bold text-neutral-400">Belum Ada Aturan Terjadwal</div>
                            <p className="text-[10px] text-neutral-500 max-w-md mx-auto">Gunakan form di atas untuk membuat aturan ketersediaan tanggal keberangkatan pertama untuk paket tour ini.</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-[11px]">
                              <thead>
                                <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-widest text-[9px] font-bold">
                                  <th className="pb-2">TANGGAL</th>
                                  <th className="pb-2">TIPE ATURAN</th>
                                  <th className="pb-2">SURCHARGE</th>
                                  <th className="pb-2">CATATAN</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-neutral-850">
                                {linkedSchedules.map((sch) => (
                                  <tr key={sch.id} className="text-neutral-200">
                                    <td className="py-3 font-mono font-bold text-amber-500">{sch.date}</td>
                                    <td className="py-3">
                                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase ${
                                        sch.type === 'blocked' ? 'bg-red-500/10 text-red-400 border border-red-500/10' :
                                        sch.type === 'peak' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/10' :
                                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                                      }`}>
                                        {sch.type}
                                      </span>
                                    </td>
                                    <td className="py-3 font-mono text-emerald-400">
                                      {sch.surcharge > 0 
                                        ? `+${currency === 'IDR' ? `Rp ${sch.surcharge.toLocaleString('id-ID')}` : `$${sch.surcharge}`}`
                                        : 'Normal'
                                      }
                                    </td>
                                    <td className="py-3 text-neutral-400 font-medium">{sch.note || '-'}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>

                {/* Right Column: Experience Details & Live Preview (4 cols on large screens) */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Live Image & Summary Preview Card */}
                  <div className={`${theme.card} border rounded-2xl overflow-hidden p-1.5 shadow-sm`}>
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-neutral-900 relative border border-neutral-800">
                      {tourForm.image ? (
                        <img 
                          src={tourForm.image} 
                          alt="Pratinjau Sampul" 
                          className="w-full h-full object-cover animate-fade-in"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as any).src = 'https://images.unsplash.com/photo-1537996194471-e657df975ab4';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-neutral-500 gap-2">
                          <EyeOff className="h-8 w-8 text-neutral-600" />
                          <span className="text-[10px] font-bold uppercase tracking-widest font-mono text-neutral-600">Belum Ada Gambar</span>
                        </div>
                      )}
                      <div className="absolute top-3 left-3 bg-neutral-950/85 backdrop-blur-md text-[9px] font-mono font-black text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-md uppercase">
                        {tourForm.category || 'Nature'}
                      </div>
                      <div className="absolute bottom-3 right-3 bg-neutral-950/85 backdrop-blur-md text-xs font-mono font-black text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                        {formatPrice(tourForm.startingPrice, tourForm.startingPriceIDR)}
                      </div>
                    </div>
                    
                    <div className="p-4 space-y-3">
                      <div>
                        <span className="text-[9px] font-mono font-black uppercase tracking-wider text-amber-500">Katalog Live Preview</span>
                        <h4 className="text-sm font-black text-white leading-tight mt-0.5 truncate">{tourForm.name || 'Judul Paket Belum Ditentukan'}</h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 font-bold mt-1 font-mono">
                          <Clock className="h-3.5 w-3.5 text-amber-500" />
                          <span>Durasi: {tourForm.duration || '-'}</span>
                          <span className="text-neutral-600">|</span>
                          <Users className="h-3.5 w-3.5 text-amber-500" />
                          <span>Private &amp; Share</span>
                        </div>
                      </div>
                      
                      <div className="text-[11px] text-neutral-400 leading-relaxed font-medium line-clamp-3 border-t border-neutral-850 pt-2.5">
                        {tourForm.description || 'Deskripsi rincian paket wisata akan tampil memikat di bagian ini pada halaman detail pemesanan pelanggan...'}
                      </div>
                    </div>
                  </div>

                  {/* Dynamic side-by-side Live Lists Previews based on selected Tab */}
                  {activeFormTab === 'itinerary' && (
                    <div className={`${theme.card} border rounded-2xl p-5 space-y-4 shadow-sm animate-fade-in`}>
                      <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-2.5 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Live Highlights Preview</span>
                      </h4>
                      {tourForm.highlights ? (
                        <div className="space-y-2">
                          {tourForm.highlights.split(',').map((h, i) => h.trim()).filter(Boolean).map((hl, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-[10.5px] font-semibold text-neutral-300">
                              <span className="h-4 w-4 rounded bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">✓</span>
                              <span>{hl}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[10px] text-neutral-500 text-center py-4">Ketik beberapa sorotan dipisahkan koma di kiri...</div>
                      )}

                      <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500 border-b border-neutral-800 pb-2.5 pt-2 flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        <span>Live Itinerary Preview</span>
                      </h4>
                      {tourForm.itinerary ? (
                        <div className="relative border-l border-amber-500/20 pl-4 space-y-3.5 ml-2">
                          {tourForm.itinerary.split('\n').map((item) => {
                            const dividerIdx = item.indexOf('-');
                            const time = dividerIdx !== -1 ? item.substring(0, dividerIdx).trim() : '08:00';
                            const desc = dividerIdx !== -1 ? item.substring(dividerIdx + 1).trim() : item;
                            return { time, desc };
                          }).filter(it => it.desc).slice(0, 4).map((it, idx) => (
                            <div key={idx} className="relative text-[10px]">
                              <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-amber-500 border border-neutral-900 ring-2 ring-amber-500/10"></span>
                              <div className="font-mono font-black text-amber-500 text-[9px]">{it.time}</div>
                              <div className="font-bold text-neutral-200 mt-0.5 leading-snug">{it.desc.split(',')[0]}</div>
                            </div>
                          ))}
                          {tourForm.itinerary.split('\n').filter(Boolean).length > 4 && (
                            <div className="text-[9px] font-mono text-neutral-500 font-bold italic pt-1">
                              + {tourForm.itinerary.split('\n').filter(Boolean).length - 4} baris lainnya...
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-[10px] text-neutral-500 text-center py-4">Tulis agenda per baris di kiri...</div>
                      )}
                    </div>
                  )}

                  {activeFormTab === 'includes' && (
                    <div className={`${theme.card} border rounded-2xl p-5 space-y-4 shadow-sm animate-fade-in`}>
                      <h4 className="text-xs font-black uppercase tracking-wider font-mono text-emerald-400 border-b border-neutral-800 pb-2.5 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Preview Sudah Termasuk</span>
                      </h4>
                      {tourForm.includes ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {tourForm.includes.split('\n').map((item, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-[10px] font-semibold text-neutral-300">
                              <span className="text-emerald-400 shrink-0 font-bold">✓</span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[10px] text-neutral-500 text-center py-2">Ketik butir inklusi di kiri...</div>
                      )}

                      <h4 className="text-xs font-black uppercase tracking-wider font-mono text-red-400 border-b border-neutral-800 pb-2.5 pt-2 flex items-center gap-1.5">
                        <X className="h-4 w-4" />
                        <span>Preview Tidak Termasuk</span>
                      </h4>
                      {tourForm.excludes ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {tourForm.excludes.split('\n').map((item, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-[10px] font-semibold text-neutral-300">
                              <span className="text-red-400 shrink-0 font-bold">✗</span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[10px] text-neutral-500 text-center py-2">Ketik butir eksklusi di kiri...</div>
                      )}
                    </div>
                  )}

                  {/* Form Submission Actions Card */}
                  <div className={`${theme.card} border border-amber-500/20 bg-amber-500/5 rounded-2xl p-5 flex flex-col gap-3 shadow-sm`}>
                    <div className="text-[11px] text-neutral-400 font-semibold leading-relaxed">
                      Lengkapi keempat sub-tab di atas secara bertahap. Klik simpan untuk menerbitkan paket secara resmi ke katalog pelanggan.
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-1">
                      <button 
                        type="button" 
                        onClick={() => {
                          setIsTourFormOpen(false);
                          setEditingTour(null);
                        }}
                        className={`px-4 py-3 rounded-xl border ${theme.border} bg-neutral-900/60 hover:bg-neutral-900 text-xs font-bold text-neutral-300 hover:text-white transition-all cursor-pointer text-center`}
                      >
                        Batal
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-black transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Save className="h-4 w-4 shrink-0" />
                        <span>Simpan Paket</span>
                      </button>
                    </div>
                  </div>

                </div>
              </form>
            </div>
          );
        }

        // Tour list with creation, edit, publish/unpublish
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">TOUR CATALOG MANAGEMENT</h3>
                <p className={`text-xs ${theme.textSecondary}`}>Tambah, ubah data rincian itinerary, harga dasar, serta kelola penerbitan (publish) paket wisata.</p>
              </div>
              <button 
                onClick={() => {
                  setEditingTour(null);
                  setTourForm({
                    id: `tour-${Date.now()}`,
                    name: '',
                    description: '',
                    duration: '',
                    startingPrice: 50,
                    startingPriceIDR: 750000,
                    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4',
                    category: 'Adventure',
                    highlights: '',
                    itinerary: '',
                    rating: 5.0,
                    reviewCount: 0,
                    includes: 'Tiket Masuk Wisata Resmi\nTransportasi Privat AC Premium\nBBM & Biaya Tol\nDriver Profesional Berpengalaman\nAir Mineral Dingin Selama Perjalanan',
                    excludes: 'Pengeluaran Pribadi & Belanja Oleh-Oleh\nMakan & Minum di Luar Paket\nUang Tip Sukarela (Driver & Pemandu)\nSewa Kuda di Lautan Pasir (Opsional)',
                    gallery: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4'],
                    whatToBring: 'Masker Gas Respirator & Kacamata Goggles (Ijen)\nPakaian Hangat / Jaket Tebal (Bromo/Ijen)\nSepatu Trekking Antiselip\nSenter / Headlamp\nBotol Air Minum Isi Ulang\nObat-obatan Pribadi'
                  });
                  setItineraryItems([]);
                  setIsTourFormOpen(true);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-4 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Buat Paket Tour Baru</span>
              </button>
            </div>

            {/* Filter Indicator */}
            {durationFilter && (
              <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/20 px-4 py-3 rounded-2xl text-xs font-bold text-amber-500 animate-fade-in">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[9px] bg-amber-500/15 border border-amber-500/35 px-2.5 py-0.5 rounded text-amber-400 font-extrabold uppercase tracking-wider">FILTER AKTIF</span>
                  <span>Menampilkan paket dengan durasi: <strong className="text-white">"{durationFilter}"</strong> ({filteredTours.length} ditemukan)</span>
                </div>
                <button
                  onClick={() => {
                    setDurationFilter(null);
                    triggerToast("Filter durasi dibersihkan");
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-neutral-950 font-black tracking-tight text-[11px] transition-all cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Hapus Filter</span>
                </button>
              </div>
            )}

            {/* Package Row Table List */}
            <div className={`${theme.card} border rounded-2xl overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`bg-neutral-900/40 text-neutral-400 font-bold uppercase text-[9px] tracking-widest border-b ${theme.border}`}>
                    <tr>
                      <th className="p-4">KODE ID</th>
                      <th className="p-4">NAMA &amp; KATEGORI PAKET</th>
                      <th className="p-4">DURASI</th>
                      <th className="p-4">HARGA MULAI</th>
                      <th className="p-4">STATUS</th>
                      <th className="p-4 text-right">TINDAKAN</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.borderSubtle}`}>
                    {filteredTours.map((tour) => (
                      <tr key={tour.id} className={theme.hover}>
                        <td className="p-4 font-mono font-bold text-amber-500">{tour.id}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-16 rounded-lg overflow-hidden bg-neutral-900 shrink-0 border border-neutral-800">
                              <img 
                                src={tour.image} 
                                alt={tour.name} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <div className="font-extrabold text-neutral-100">{tour.name}</div>
                              <div className="text-[10px] font-mono font-bold text-amber-500/80 uppercase mt-0.5">{tour.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => {
                              setDurationFilter(tour.duration);
                              triggerToast(`Memfilter paket dengan durasi: ${tour.duration}`);
                            }}
                            className="flex items-center gap-1.5 font-bold text-neutral-300 hover:text-amber-500 transition-colors cursor-pointer group text-left px-2 py-1 rounded-lg hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20"
                            title={`Klik untuk menyaring durasi "${tour.duration}"`}
                          >
                            <span className="group-hover:underline">⏱️ {tour.duration}</span>
                            <Search className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-amber-500 shrink-0" />
                          </button>
                        </td>
                        <td className="p-4 font-mono font-bold text-emerald-400">
                          {formatPrice(tour.startingPrice, tour.startingPriceIDR)}
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-black uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                            <Check className="h-3 w-3" /> Published
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            {/* 1. View published item on customer frontend */}
                            <button 
                              onClick={() => {
                                setPage('tours');
                                setSearchParams({ ...searchParams, selectedTourId: tour.id });
                                triggerToast(`Membuka halaman website untuk paket "${tour.name}"`);
                              }}
                              className={`p-2 rounded-xl border ${theme.border} ${theme.hover} text-indigo-400 hover:text-indigo-300 transition-all cursor-pointer`} 
                              title="Lihat di Website"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>

                            {/* 2. Duplicate item */}
                            <button 
                              onClick={() => {
                                const randomSuffix = Math.floor(1000 + Math.random() * 9000);
                                const duplicatedTour = {
                                  ...tour,
                                  id: `${tour.id}-copy-${randomSuffix}`,
                                  name: `${tour.name} (Salinan)`
                                };
                                addTour(duplicatedTour);
                                triggerToast(`Berhasil menduplikasi paket "${tour.name}"`);
                              }}
                              className={`p-2 rounded-xl border ${theme.border} ${theme.hover} text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer`} 
                              title="Duplikat Paket"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>

                            {/* 3. Edit item */}
                            <button 
                              onClick={() => {
                                setEditingTour(tour);
                                setTourForm({
                                  id: tour.id,
                                  name: tour.name,
                                  description: tour.description,
                                  duration: tour.duration,
                                  startingPrice: tour.startingPrice,
                                  startingPriceIDR: tour.startingPriceIDR,
                                  image: tour.image,
                                  category: tour.category,
                                  highlights: tour.highlights?.join(', ') || '',
                                  itinerary: tour.itinerary?.join('\n') || '',
                                  rating: tour.rating || 5.0,
                                  reviewCount: tour.reviewCount || 0,
                                  includes: tour.includes?.join('\n') || '',
                                  excludes: tour.excludes?.join('\n') || '',
                                  gallery: tour.gallery || [],
                                  whatToBring: tour.whatToBring?.join('\n') || ''
                                });
                                setItineraryItems(parseItineraryToForm(tour.itinerary));
                                setIsTourFormOpen(true);
                              }}
                              className={`p-2 rounded-xl border ${theme.border} ${theme.hover} text-amber-500 transition-all cursor-pointer`} 
                              title="Edit"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>

                            {/* 4. Delete item */}
                            <button 
                              onClick={() => {
                                if (confirm(`Apakah Anda yakin ingin menghapus paket tour "${tour.name}"?`)) {
                                  deleteTour(tour.id);
                                  triggerToast('Paket tour berhasil dihapus');
                                }
                              }} 
                              className={`p-2 rounded-xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 transition-all cursor-pointer`} 
                              title="Hapus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }

      case 'schedule': {
        // Selected Month Dates calculation
        const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
        const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay(); // 0 = Sunday, 6 = Saturday

        const prevMonthDays = new Date(calendarYear, calendarMonth, 0).getDate();
        const paddedPrevDays = [];
        for (let i = firstDayIndex - 1; i >= 0; i--) {
          paddedPrevDays.push({
            day: prevMonthDays - i,
            isCurrentMonth: false,
            monthOffset: -1
          });
        }

        const currentMonthDays = [];
        for (let d = 1; d <= totalDays; d++) {
          currentMonthDays.push({
            day: d,
            isCurrentMonth: true,
            monthOffset: 0
          });
        }

        const totalCells = paddedPrevDays.length + currentMonthDays.length;
        const nextMonthCellsNeeded = (7 - (totalCells % 7)) % 7;
        const paddedNextDays = [];
        for (let d = 1; d <= nextMonthCellsNeeded; d++) {
          paddedNextDays.push({
            day: d,
            isCurrentMonth: false,
            monthOffset: 1
          });
        }

        const allCalendarCells = [...paddedPrevDays, ...currentMonthDays, ...paddedNextDays];

        const getCellDateStr = (cell: { day: number, isCurrentMonth: boolean, monthOffset: number }) => {
          let targetYear = calendarYear;
          let targetMonth = calendarMonth + cell.monthOffset;
          if (targetMonth < 0) {
            targetMonth = 11;
            targetYear--;
          } else if (targetMonth > 11) {
            targetMonth = 0;
            targetYear++;
          }
          return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`;
        };

        const INDO_MONTH_NAMES = [
          "Januari", "Februari", "Maret", "April", "Mei", "Juni",
          "Juli", "Agustus", "September", "Oktober", "November", "Desember"
        ];

        const handlePrevMonth = () => {
          if (calendarMonth === 0) {
            setCalendarMonth(11);
            setCalendarYear(prev => prev - 1);
          } else {
            setCalendarMonth(prev => prev - 1);
          }
        };

        const handleNextMonth = () => {
          if (calendarMonth === 11) {
            setCalendarMonth(0);
            setCalendarYear(prev => prev + 1);
          } else {
            setCalendarMonth(prev => prev + 1);
          }
        };

        const selectedDateSchedules = schedules.filter(s => s.date === selectedCalendarDate);

        const getIndonesianDateLabel = (dateStr: string) => {
          try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            const daysInIndo = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
            const monthsInIndo = [
              "Januari", "Februari", "Maret", "April", "Mei", "Juni",
              "Juli", "Agustus", "September", "Oktober", "November", "Desember"
            ];
            return `${daysInIndo[date.getDay()]}, ${date.getDate()} ${monthsInIndo[date.getMonth()]} ${date.getFullYear()}`;
          } catch (e) {
            return dateStr;
          }
        };

        return (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500 flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 animate-pulse" />
                  <span>KALENDER DEPARTURE &amp; JADWAL SUPIR</span>
                </h3>
                <p className={`text-xs ${theme.textSecondary}`}>
                  Kelola jadwal supir, alokasi armada mobil, surcharge hari raya, atau hari pemeliharaan kawah secara visual interaktif.
                </p>
              </div>
              <button 
                onClick={() => {
                  setNewScheduleForm({
                    date: selectedCalendarDate,
                    type: 'allocation',
                    tourId: tours[0]?.id || '',
                    driver: '',
                    vehicle: '',
                    surcharge: 0,
                    note: ''
                  });
                  setIsScheduleFormOpen(true);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus className="h-4 w-4" />
                <span>Buat Jadwal Baru</span>
              </button>
            </div>

            {/* Calendar double pane grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Side: Visual Calendar Grid */}
              <div className={`lg:col-span-8 ${theme.card} border rounded-3xl p-5 md:p-6 space-y-4`}>
                <div className="flex items-center justify-between border-b border-neutral-800/10 pb-4">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-extrabold text-white font-mono tracking-tight uppercase">
                      Navigasi Bulanan
                    </h4>
                    <span className="text-xl font-black text-amber-500 font-sans tracking-tight">
                      {INDO_MONTH_NAMES[calendarMonth]} {calendarYear}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={handlePrevMonth}
                      className={`p-2 rounded-xl border ${theme.border} hover:bg-neutral-800/30 text-neutral-400 hover:text-white transition-all cursor-pointer`}
                      title="Bulan Sebelumnya"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => {
                        const now = new Date();
                        setCalendarMonth(now.getMonth());
                        setCalendarYear(now.getFullYear());
                        setSelectedCalendarDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`);
                      }}
                      className={`px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl border ${theme.border} hover:bg-neutral-800/30 text-neutral-300 hover:text-white transition-all cursor-pointer`}
                    >
                      Hari Ini
                    </button>
                    <button 
                      onClick={handleNextMonth}
                      className={`p-2 rounded-xl border ${theme.border} hover:bg-neutral-800/30 text-neutral-400 hover:text-white transition-all cursor-pointer`}
                      title="Bulan Berikutnya"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono font-black uppercase text-amber-500/80 tracking-widest border-b border-dashed border-neutral-800/10 pb-2">
                  <span>Min</span>
                  <span>Sen</span>
                  <span>Sel</span>
                  <span>Rab</span>
                  <span>Kam</span>
                  <span>Jum</span>
                  <span>Sab</span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {allCalendarCells.map((cell, idx) => {
                    const dateStr = getCellDateStr(cell);
                    const isSelected = selectedCalendarDate === dateStr;
                    const cellSchedulesList = schedules.filter(s => s.date === dateStr);
                    const hasAlloc = cellSchedulesList.some(s => s.type === 'allocation');
                    const hasPeak = cellSchedulesList.some(s => s.type === 'peak');
                    const hasBlocked = cellSchedulesList.some(s => s.type === 'blocked');

                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedCalendarDate(dateStr)}
                        className={`min-h-[75px] md:min-h-[90px] rounded-2xl p-2 flex flex-col justify-between border cursor-pointer transition-all ${
                          !cell.isCurrentMonth 
                            ? 'opacity-30 bg-transparent border-transparent hover:border-neutral-800' 
                            : 'bg-neutral-900/40 border-white/5 hover:border-amber-500/50'
                        } ${
                          isSelected 
                            ? 'border-amber-500 bg-amber-500/5 shadow-md shadow-amber-500/5 scale-[1.01]' 
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[11px] font-mono font-black ${
                            isSelected ? 'text-amber-400 font-extrabold' : 'text-neutral-300'
                          }`}>
                            {cell.day}
                          </span>
                          
                          <div className="flex gap-1">
                            {hasBlocked && <span className="h-1.5 w-1.5 rounded-full bg-rose-500" title="Kunjungan Blocked" />}
                            {hasPeak && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" title="Surcharge Peak" />}
                            {hasAlloc && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Departure Allocated" />}
                          </div>
                        </div>

                        <div className="space-y-1 mt-1 text-left">
                          {cellSchedulesList.slice(0, 2).map((sc, sIdx) => (
                            <div 
                              key={sIdx} 
                              className={`text-[8px] leading-snug px-1 rounded truncate font-semibold select-none ${
                                sc.type === 'allocation' 
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' 
                                  : sc.type === 'peak'
                                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/25'
                              }`}
                            >
                              {sc.type === 'allocation' 
                                ? `🚗 ${sc.driver || 'Driver'}` 
                                : sc.type === 'peak'
                                  ? `📈 +${sc.surcharge}%`
                                  : `🚫 Blocked`
                              }
                            </div>
                          ))}
                          {cellSchedulesList.length > 2 && (
                            <div className="text-[7px] text-center text-neutral-400 font-black font-mono">
                              +{cellSchedulesList.length - 2} Lainnya
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Selected Date Detail & Activity Center */}
              <div className="lg:col-span-4 space-y-4">
                <div className={`${theme.card} border rounded-3xl p-5 md:p-6 space-y-4 text-left`}>
                  <div className="border-b border-neutral-800/10 pb-3">
                    <span className="text-[9px] uppercase font-mono text-amber-500 font-black tracking-widest block mb-0.5">DETAIL AKTIVITAS HARIAN</span>
                    <h4 className="text-xs font-black text-neutral-200">
                      {getIndonesianDateLabel(selectedCalendarDate)}
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {selectedDateSchedules.length === 0 ? (
                      <div className="text-center py-10 px-4 space-y-3 bg-neutral-900/10 rounded-2xl border border-dashed border-neutral-850">
                        <div className="p-2.5 bg-neutral-800 text-neutral-400 rounded-full inline-block">
                          <Calendar className="h-5 w-5" />
                        </div>
                        <p className="text-[11px] text-neutral-400 leading-relaxed max-w-xs mx-auto text-center">
                          Tidak ada penugasan supir, surcharge hari libur, atau pembatasan khusus pada tanggal ini.
                        </p>
                      </div>
                    ) : (
                      selectedDateSchedules.map((sc: any) => {
                        const tourObj = tours.find(t => t.id === sc.tourId);
                        return (
                          <div 
                            key={sc.id} 
                            className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 text-xs leading-relaxed ${
                              sc.type === 'allocation'
                                ? 'bg-emerald-500/5 border-emerald-500/15'
                                : sc.type === 'peak'
                                  ? 'bg-amber-500/5 border-amber-500/15'
                                  : 'bg-rose-500/5 border-rose-500/15'
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                                  sc.type === 'allocation'
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : sc.type === 'peak'
                                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                }`}>
                                  {sc.type === 'allocation' ? 'Alokasi Supir' : sc.type === 'peak' ? 'Peak Season' : 'Blocked Rute'}
                                </span>
                                
                                <button
                                  onClick={() => {
                                    if (confirm(`Hapus aturan jadwal ini dari kalender?`)) {
                                      deleteSchedule(sc.id);
                                      triggerToast('Jadwal berhasil dihapus dari kalender');
                                    }
                                  }}
                                  className="text-neutral-500 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
                                  title="Hapus"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div>
                                <h5 className="font-extrabold text-neutral-200 uppercase tracking-tight font-mono text-[11px]">
                                  {sc.type === 'allocation' 
                                    ? (tourObj ? tourObj.name : 'Tour Departures') 
                                    : `Aturan Surcharge & Event`
                                  }
                                </h5>
                                {sc.note && (
                                  <p className="text-[10px] text-neutral-400 mt-1 italic">
                                    "{sc.note}"
                                  </p>
                                )}
                              </div>

                              {sc.type === 'allocation' && (
                                <div className="p-3 bg-neutral-900/40 rounded-xl space-y-1.5 border border-white/5 font-mono text-[10px]">
                                  <div className="flex justify-between text-neutral-300">
                                    <span>👨‍✈️ Driver:</span>
                                    <strong className="text-amber-500">{sc.driver || 'Belum diisi'}</strong>
                                  </div>
                                  <div className="flex justify-between text-neutral-300">
                                    <span>🚗 Armada:</span>
                                    <strong className="text-amber-500">{sc.vehicle || 'Belum diisi'}</strong>
                                  </div>
                                </div>
                              )}

                              {sc.type === 'peak' && (
                                <div className="p-2.5 bg-amber-500/5 rounded-xl border border-amber-500/20 text-center font-bold text-amber-400 font-mono text-[11px]">
                                  Surcharge Liburan: +{sc.surcharge || 0}%
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}

                    <button 
                      onClick={() => {
                        setNewScheduleForm({
                          date: selectedCalendarDate,
                          type: 'allocation',
                          tourId: tours[0]?.id || '',
                          driver: '',
                          vehicle: '',
                          surcharge: 0,
                          note: ''
                        });
                        setIsScheduleFormOpen(true);
                      }}
                      className="w-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 font-black text-[11px] uppercase tracking-wider py-3 rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Tambah Jadwal Tanggal {selectedCalendarDate.split('-')[2]}</span>
                    </button>
                  </div>
                </div>

                <div className={`${theme.card} border rounded-3xl p-4 text-xs space-y-2 text-neutral-400 text-left`}>
                  <p className="font-bold text-neutral-300">Panduan Warna Kalender:</p>
                  <div className="flex flex-col gap-1.5 text-[10px] font-medium font-mono">
                    <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Alokasi Driver &amp; Unit (Keberangkatan)</span>
                    <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-500" /> Hari Libur / Peak Season Surcharge</span>
                    <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-rose-500" /> Hari Pembatasan Rute (Blocked)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Inline creation form */}
            <AnimatePresence>
              {isScheduleFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`${theme.card} border rounded-3xl p-6 max-w-md w-full space-y-6 shadow-2xl overflow-y-auto`}
                  >
                    <div className="flex justify-between items-center border-b border-neutral-850 pb-4">
                      <h4 className="text-sm font-black uppercase tracking-wider font-mono text-amber-500">TAMBAH JADWAL DEPARTURE</h4>
                      <button onClick={() => setIsScheduleFormOpen(false)} className="text-neutral-400 hover:text-white cursor-pointer"><X className="h-4 w-4" /></button>
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        addSchedule(newScheduleForm);
                        triggerToast('Jadwal baru berhasil disimpan!');
                        setIsScheduleFormOpen(false);
                      }}
                      className="space-y-4 text-xs text-left"
                    >
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-neutral-500 uppercase">Pilih Tanggal</label>
                        <input 
                          type="date" 
                          required
                          value={newScheduleForm.date}
                          onChange={(e) => setNewScheduleForm({ ...newScheduleForm, date: e.target.value })}
                          className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500 font-mono`} 
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-neutral-500 uppercase">Tipe Jadwal</label>
                        <select 
                          value={newScheduleForm.type}
                          onChange={(e) => setNewScheduleForm({ ...newScheduleForm, type: e.target.value as any })}
                          className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500`}
                        >
                          <option value="allocation">Alokasi Supir &amp; Unit</option>
                          <option value="peak">Peak Season Surcharge</option>
                        </select>
                      </div>

                      {newScheduleForm.type === 'allocation' ? (
                        <>
                          <div className="space-y-1 text-left">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Pilih Paket Wisata</label>
                            <select 
                              value={newScheduleForm.tourId}
                              onChange={(e) => setNewScheduleForm({ ...newScheduleForm, tourId: e.target.value })}
                              className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500`}
                            >
                              {tours.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1 text-left">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Nama Supir (Driver)</label>
                            <input 
                              type="text" 
                              required
                              value={newScheduleForm.driver}
                              onChange={(e) => setNewScheduleForm({ ...newScheduleForm, driver: e.target.value })}
                              placeholder="Contoh: Made Wijaya" 
                              className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500`} 
                            />
                          </div>
                          <div className="space-y-1 text-left">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Unit Mobil &amp; Plat Nomor</label>
                            <input 
                              type="text" 
                              required
                              value={newScheduleForm.vehicle}
                              onChange={(e) => setNewScheduleForm({ ...newScheduleForm, vehicle: e.target.value })}
                              placeholder="Contoh: Innova Reborn (DK 1289 AA)" 
                              className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500`} 
                            />
                          </div>
                        </>
                      ) : (
                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Persentase Surcharge (%)</label>
                          <input 
                            type="number" 
                            required
                            value={newScheduleForm.surcharge}
                            onChange={(e) => setNewScheduleForm({ ...newScheduleForm, surcharge: Number(e.target.value) })}
                            placeholder="Contoh: 15" 
                            className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500 font-mono`} 
                          />
                        </div>
                      )}

                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-neutral-500 uppercase">Catatan / Memo Tambahan</label>
                        <input 
                          type="text" 
                          value={newScheduleForm.note}
                          onChange={(e) => setNewScheduleForm({ ...newScheduleForm, note: e.target.value })}
                          placeholder="Contoh: Tamu minta supir yang bisa bahasa Inggris" 
                          className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500`} 
                        />
                      </div>

                      <div className="pt-4 border-t border-neutral-850 flex justify-end gap-2.5">
                        <button type="button" onClick={() => setIsScheduleFormOpen(false)} className={`px-4 py-2 border ${theme.border} ${theme.hover} rounded-xl font-bold cursor-pointer`}>Batal</button>
                        <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black rounded-xl cursor-pointer">Simpan Jadwal</button>
                      </div>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        );
      }

      case 'booking': {
        // Daftar booking untuk departemen tours
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">TOUR BOOKINGS MANIFEST</h3>
                <p className={`text-xs ${theme.textSecondary}`}>Konfirmasi pembayaran, tandai status keberangkatan, dan cetak manifest wisatawan.</p>
              </div>
            </div>

            <div className="space-y-3">
              {tourBookings.length === 0 ? (
                <div className={`${theme.card} border rounded-2xl p-8 text-center text-xs ${theme.textSecondary}`}>
                  Tidak ada data booking tour wisata yang tercatat.
                </div>
              ) : (
                tourBookings.map((b) => (
                  <div key={b.id} className={`${theme.card} border rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-neutral-700 transition-all text-left`}>
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-bold font-mono">
                        TR
                      </div>
                      <div className="space-y-1.5 text-left">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-black text-amber-500">{b.id}</span>
                          <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                            b.status === 'Completed' ? 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>{b.status}</span>
                          <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                            b.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}>{b.paymentStatus || 'Unpaid'}</span>
                        </div>
                        <h4 className="text-sm font-black tracking-tight">{b.customerName}</h4>
                        <p className={`text-xs font-bold text-neutral-200`}>{b.serviceName}</p>
                        <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${theme.textSecondary}`}>
                          <span className="flex items-center gap-1">⏱️ Tanggal: {b.details?.date}</span>
                          <span className="flex items-center gap-1">👥 Tamu: {b.details?.guests} Pax</span>
                          <span className="flex items-center gap-1">📞 Telp: {b.customerPhone}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-neutral-850">
                      <span className="text-xs font-mono font-black text-emerald-500">
                        {formatPrice(b.totalPrice, b.totalPriceIDR)}
                      </span>
                      <div className="flex gap-2">
                        {b.paymentStatus !== 'Paid' && (
                          <button 
                            onClick={() => {
                              updateBookingStatus(b.id, b.status, 'Paid');
                              triggerToast(`Booking ${b.id} ditandai LUNAS`);
                            }} 
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[11px] font-extrabold cursor-pointer"
                          >
                            Set Lunas
                          </button>
                        )}
                        {b.status !== 'Completed' && (
                          <button 
                            onClick={() => {
                              updateBookingStatus(b.id, 'Completed', b.paymentStatus);
                              triggerToast(`Booking ${b.id} ditandai SELESAI`);
                            }} 
                            className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-[11px] font-extrabold cursor-pointer"
                          >
                            Set Selesai
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      }

      case 'customer':
      case 'payment':
      case 'finance':
      case 'reports':
      case 'settings':
      default:
        // Render standard mock subtabs
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500">Layanan Minor: {activeSubTab.toUpperCase()}</h4>
            <div className={`${theme.card} border rounded-2xl p-6 text-xs ${theme.textSecondary}`}>
              Detail finansial / ulasan tamu telah tersinkronisasi otomatis dengan server utama PT. Sawah Jaya Trans.
            </div>
          </div>
        );
    }
  };

  const renderAirportSubTabContent = () => {
    // Filter bookings for airport
    const airportBookings = bookings.filter(b => b.type === 'airport');

    switch (activeSubTab) {
      case 'dashboard': {
        const totalSalesUSD = airportBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        const totalSalesIDR = airportBookings.reduce((sum, b) => sum + (b.totalPriceIDR || 0), 0);
        const activePickups = airportBookings.filter(b => b.status === 'Confirmed').length;

        return (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Header banner */}
            <div className={`${theme.innerCard} border rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
              <div className="space-y-1">
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500 flex items-center gap-2">
                  <Plane className="h-4.5 w-4.5 animate-bounce" />
                  ANALITIK AIRPORT TRANSFER SERVICE
                </h3>
                <p className={`text-xs ${theme.textSecondary}`}>
                  Sirkulasi armada penjemputan bandara (DPS, SUB, YIA, CGK), flight schedule tracking, dan penugasan chauffeur.
                </p>
              </div>
              <span className="text-[10px] font-mono font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full">
                DIVISI: SJT_AIRPORT_TRANSFER
              </span>
            </div>

            {/* Airport Transfer Specific Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Rute Terbit" value={`${airportRoutes.length} Rute`} change="Published" isPositive={true} label="Active connections" icon={Globe} />
              <StatCard title="Omset Transfer" value={currency === 'USD' ? `$${totalSalesUSD}` : `IDR ${(totalSalesIDR / 1000000).toFixed(1)}M`} change="+18.2%" isPositive={true} label="Minggu ini" icon={BarChart3} />
              <StatCard title="Flight Pickups" value={`${activePickups} Penjemputan`} change="On Time" isPositive={true} label="Hari ini" icon={Truck} />
              <StatCard title="Surcharge Rate" value="Normal" change="0% Fee" isPositive={true} label="No Peak Fee" icon={Percent} />
            </div>

            {/* Layout for Airport Transfers */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Destination Area Analysis */}
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                  Destinasi Terpopuler (Wisatawan)
                </h4>
                <div className="space-y-3.5 pt-2">
                  {[
                    { name: 'Ubud Area (DPS)', value: '45%' },
                    { name: 'Surabaya City (SUB)', value: '30%' },
                    { name: 'Malang / Batu (SUB)', value: '15%' },
                    { name: 'Seminyak/Kuta (DPS)', value: '10%' }
                  ].map((x, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold">{x.name}</span>
                        <span className="font-mono text-neutral-400">{x.value}</span>
                      </div>
                      <div className="h-1.5 w-full bg-neutral-850 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: x.value }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flight Monitor List */}
              <div className={`lg:col-span-2 ${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2 flex justify-between items-center">
                  <span>Flight Terminal arrivals Monitor</span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">● LIVE FIDS LINKED</span>
                </h4>
                <div className="space-y-3 pt-2">
                  {[
                    { fl: 'SQ-938', route: 'SIN ➔ DPS', time: '14:20', driver: 'Made Wijaya', status: 'Landed', color: 'bg-emerald-500/10 text-emerald-400' },
                    { fl: 'GA-291', route: 'CGK ➔ SUB', time: '15:10', driver: 'Budi Santoso', status: 'On Time', color: 'bg-amber-500/10 text-amber-400' },
                    { fl: 'QF-117', route: 'SYD ➔ DPS', time: '16:45', driver: 'Agus Setiawan', status: 'Delayed (+20m)', color: 'bg-rose-500/10 text-rose-400' }
                  ].map((f, i) => (
                    <div key={i} className={`flex justify-between items-center p-3 rounded-xl ${theme.innerCard} border text-xs text-left`}>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-black text-amber-500 text-sm">{f.fl}</span>
                        <div className="text-left">
                          <p className="font-extrabold">{f.route}</p>
                          <p className={`text-[10px] ${theme.textSecondary}`}>Landing: {f.time} • Supir: {f.driver}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full ${f.color}`}>
                        {f.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'management': {
        // Management of routes and transfer base fees
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">AIRPORT TRANSFER ROUTES &amp; PRICING</h3>
                <p className={`text-xs ${theme.textSecondary}`}>Kelola daftar rute antar jemput dari bandara utama Bali dan Jawa Timur beserta tarif dasar kendaraan.</p>
              </div>
              <button 
                onClick={() => {
                  setEditingAirportRoute(null);
                  setAirportForm({
                    id: `ar-${Date.now()}`,
                    airport: 'DPS',
                    city: 'Ubud',
                    priceUSD: 30,
                    priceIDR: 450000,
                    status: 'Published'
                  });
                  setIsAirportFormOpen(true);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-4 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Buat Rute Airport Baru</span>
              </button>
            </div>

            {/* List Table of Routes */}
            <div className={`${theme.card} border rounded-2xl overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`bg-neutral-900/40 text-neutral-400 font-bold uppercase text-[9px] tracking-widest border-b ${theme.border}`}>
                    <tr>
                      <th className="p-4">KODE RUTE</th>
                      <th className="p-4">BANDARA ASAL</th>
                      <th className="p-4">KOTA/AREA TUJUAN</th>
                      <th className="p-4">TARIF USD</th>
                      <th className="p-4">TARIF IDR</th>
                      <th className="p-4">STATUS</th>
                      <th className="p-4 text-right">TINDAKAN</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.borderSubtle}`}>
                    {airportRoutes.map((row) => (
                      <tr key={row.id} className={theme.hover}>
                        <td className="p-4 font-mono font-bold text-amber-500">{row.id}</td>
                        <td className="p-4 font-black">✈️ {row.airport}</td>
                        <td className="p-4 font-extrabold">{row.city}</td>
                        <td className="p-4 font-mono font-bold text-emerald-500">${row.priceUSD}</td>
                        <td className="p-4 font-mono font-bold text-emerald-500">Rp {row.priceIDR.toLocaleString('id-ID')}</td>
                        <td className="p-4">
                          <span className="text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                            {row.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => {
                                setEditingAirportRoute(row);
                                setAirportForm({
                                  id: row.id,
                                  airport: row.airport,
                                  city: row.city,
                                  priceUSD: row.priceUSD,
                                  priceIDR: row.priceIDR,
                                  status: row.status
                                });
                                setIsAirportFormOpen(true);
                              }}
                              className={`p-1.5 rounded-lg border ${theme.border} ${theme.hover} text-amber-500 cursor-pointer`} 
                              title="Edit"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm(`Apakah Anda yakin ingin menghapus rute ${row.airport} ke ${row.city}?`)) {
                                  setAirportRoutes(airportRoutes.filter(r => r.id !== row.id));
                                  triggerToast('Rute transfer berhasil dihapus');
                                }
                              }} 
                              className={`p-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 cursor-pointer`} 
                              title="Hapus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Airport Transfer Form Modal */}
            <AnimatePresence>
              {isAirportFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`${theme.card} border rounded-3xl p-6 max-w-md w-full space-y-6 shadow-2xl`}
                  >
                    <div className="flex justify-between items-center border-b border-neutral-850 pb-4">
                      <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">
                        {editingAirportRoute ? 'EDIT RUTE TRANSFER' : 'BUAT RUTE TRANSFER BARU'}
                      </h3>
                      <button onClick={() => setIsAirportFormOpen(false)} className="text-neutral-400 hover:text-white cursor-pointer"><X className="h-4 w-4" /></button>
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (editingAirportRoute) {
                          setAirportRoutes(airportRoutes.map(r => r.id === airportForm.id ? airportForm : r));
                          triggerToast('Rute transfer berhasil diperbarui');
                        } else {
                          setAirportRoutes([airportForm, ...airportRoutes]);
                          triggerToast('Rute transfer baru berhasil didaftarkan');
                        }
                        setIsAirportFormOpen(false);
                      }}
                      className="space-y-4 text-xs text-left"
                    >
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-neutral-500 uppercase">Bandara Asal</label>
                        <select 
                          value={airportForm.airport}
                          onChange={(e) => setAirportForm({ ...airportForm, airport: e.target.value })}
                          className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500`}
                        >
                          <option value="DPS">DPS - Ngurah Rai (Bali)</option>
                          <option value="SUB">SUB - Juanda (Surabaya)</option>
                          <option value="YIA">YIA - Yogyakarta Intl</option>
                          <option value="CGK">CGK - Soekarno-Hatta (Jakarta)</option>
                        </select>
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-neutral-500 uppercase">Kota / Area Tujuan</label>
                        <input 
                          type="text" 
                          required
                          value={airportForm.city}
                          onChange={(e) => setAirportForm({ ...airportForm, city: e.target.value })}
                          placeholder="Contoh: Ubud, Kuta, Malang, Batu" 
                          className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500`} 
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-left">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Harga USD</label>
                          <input 
                            type="number" 
                            required
                            value={airportForm.priceUSD}
                            onChange={(e) => setAirportForm({ ...airportForm, priceUSD: Number(e.target.value) })}
                            placeholder="30" 
                            className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500 font-mono`} 
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Harga IDR</label>
                          <input 
                            type="number" 
                            required
                            value={airportForm.priceIDR}
                            onChange={(e) => setAirportForm({ ...airportForm, priceIDR: Number(e.target.value) })}
                            placeholder="450000" 
                            className={`w-full ${theme.input} border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500 font-mono`} 
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-neutral-850 flex justify-end gap-2.5">
                        <button type="button" onClick={() => setIsAirportFormOpen(false)} className={`px-4 py-2 border ${theme.border} ${theme.hover} rounded-xl font-bold cursor-pointer`}>Batal</button>
                        <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black rounded-xl cursor-pointer">Simpan Rute</button>
                      </div>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        );
      }

      case 'schedule': {
        // Flight landing schedule & dispatcher control
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">FLIGHT ARRIVAL COORDINATION SCHEDULE</h3>
              <p className={`text-xs ${theme.textSecondary}`}>Amati jadwal kedatangan penerbangan wisatawan, sinkronkan waktu landing, dan konfirmasi penugasan driver.</p>
            </div>

            <div className={`${theme.card} border rounded-2xl overflow-hidden`}>
              <div className="p-5 border-b border-neutral-850 flex justify-between items-center bg-neutral-900/10 text-left">
                <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 text-left">Chauffeur Dispatcher Queue</h4>
                <span className="text-[10px] font-mono text-neutral-500">Hari ini: 2026-07-11</span>
              </div>
              <div className="p-5 space-y-4">
                {[
                  { fl: 'SQ-938', guest: 'John Miller', dest: 'Ubud Area', landing: '14:20 (DPS)', driver: 'Made Wijaya', car: 'Avanza (DK 1024 AW)', status: 'Landed' },
                  { fl: 'GA-291', guest: 'Hiroshi Tanaka', dest: 'Batu / Malang', landing: '15:10 (SUB)', driver: 'Budi Santoso', car: 'Innova (L 1289 AA)', status: 'Driver Waiting' },
                  { fl: 'EK-398', guest: 'Sarah Connor', dest: 'Surabaya City', landing: '18:30 (SUB)', driver: 'Agus Setiawan', car: 'Alphard (L 99 VIP)', status: 'Scheduled' }
                ].map((s, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border ${theme.border} ${theme.innerCard} flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs text-left`}>
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center font-black font-mono">
                        {s.fl.slice(0, 2)}
                      </div>
                      <div className="text-left">
                        <p className="font-extrabold">{s.fl} • Tamu: {s.guest}</p>
                        <p className={`text-[10px] ${theme.textSecondary}`}>Landing: {s.landing} ➔ Dest: {s.dest}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="text-left font-mono text-[10px]">
                        <p><span className="text-neutral-500 font-bold">Chauffeur:</span> {s.driver}</p>
                        <p><span className="text-neutral-500 font-bold">Mobil:</span> {s.car}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        s.status === 'Landed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                        s.status === 'Driver Waiting' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 
                        'bg-neutral-500/10 text-neutral-400 border border-neutral-500/20'
                      }`}>
                        {s.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'booking': {
        // Airport transfer booking list
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">AIRPORT TRANSFER MANIFEST LIST</h3>
                <p className={`text-xs ${theme.textSecondary}`}>Daftar lengkap order penjemputan bandara, status pembayaran Midtrans, dan alokasi data supir.</p>
              </div>
            </div>

            <div className="space-y-3">
              {airportBookings.length === 0 ? (
                <div className={`${theme.card} border rounded-2xl p-8 text-center text-xs ${theme.textSecondary}`}>
                  Tidak ada data booking penjemputan bandara yang tercatat.
                </div>
              ) : (
                airportBookings.map((b) => (
                  <div key={b.id} className={`${theme.card} border rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-neutral-700 transition-all text-left`}>
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-bold font-mono">
                        AP
                      </div>
                      <div className="space-y-1.5 text-left">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-black text-amber-500">{b.id}</span>
                          <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                            b.status === 'Completed' ? 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>{b.status}</span>
                          <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                            b.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}>{b.paymentStatus || 'Unpaid'}</span>
                        </div>
                        <h4 className="text-sm font-black tracking-tight">{b.customerName}</h4>
                        <p className={`text-xs font-bold text-neutral-200`}>{b.serviceName}</p>
                        <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${theme.textSecondary}`}>
                          <span className="flex items-center gap-1">⏱️ Tanggal: {b.details?.date} {b.details?.time}</span>
                          <span className="flex items-center gap-1">🛫 Penerbangan: {b.details?.flightNumber || 'N/A'}</span>
                          <span className="flex items-center gap-1">📞 Telp: {b.customerPhone}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-neutral-850">
                      <span className="text-xs font-mono font-black text-emerald-500">
                        {formatPrice(b.totalPrice, b.totalPriceIDR)}
                      </span>
                      <div className="flex gap-2">
                        {b.paymentStatus !== 'Paid' && (
                          <button 
                            onClick={() => {
                              updateBookingStatus(b.id, b.status, 'Paid');
                              triggerToast(`Booking ${b.id} ditandai LUNAS`);
                            }} 
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[11px] font-extrabold cursor-pointer"
                          >
                            Set Lunas
                          </button>
                        )}
                        {b.status !== 'Completed' && (
                          <button 
                            onClick={() => {
                              updateBookingStatus(b.id, 'Completed', b.paymentStatus);
                              triggerToast(`Booking ${b.id} ditandai SELESAI`);
                            }} 
                            className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-[11px] font-extrabold cursor-pointer"
                          >
                            Set Selesai
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      }

      case 'customer':
      case 'payment':
      case 'finance':
      case 'reports':
      case 'settings':
      default:
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <h4 className="text-xs font-black uppercase tracking-wider font-mono text-amber-500">Layanan Minor: {activeSubTab.toUpperCase()}</h4>
            <div className={`${theme.card} border rounded-2xl p-6 text-xs ${theme.textSecondary}`}>
              Detail finansial / ulasan tamu telah tersinkronisasi otomatis dengan server utama PT. Sawah Jaya Trans.
            </div>
          </div>
        );
    }
  };

  // --- MODULE SKELETON PLACEHOLDERS ---
  const renderModuleTabContent = (moduleName: string) => {
    if (activeModule === 'tours') {
      return renderToursSubTabContent();
    }
    if (activeModule === 'airport') {
      return renderAirportSubTabContent();
    }
    switch (activeSubTab) {
      case 'dashboard':
        return (
          <div className="space-y-6 animate-fade-in">
            {/* Module Overview Header */}
            <div className={`${theme.innerCard} border rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
              <div className="space-y-1">
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500 flex items-center gap-2">
                  <Sparkles className="h-4.5 w-4.5 animate-pulse" />
                  WORKSPACE OVERVIEW: {moduleName}
                </h3>
                <p className={`text-xs ${theme.textSecondary}`}>
                  Ini adalah halaman dashboard peninjauan operasional real-time khusus departemen {moduleName}.
                </p>
              </div>
              <span className="text-[10px] font-mono font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full">
                DEPARTMENT ID: {moduleName.toUpperCase().replace(' ', '_')}
              </span>
            </div>

            {/* Mock Stat Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Daily Departures" value="14 Trips" change="+12%" isPositive={true} label="vs kemarin" icon={Calendar} />
              <StatCard title="Active Crews" value="18 Persons" change="98%" isPositive={true} label="Tingkat Utilisasi" icon={Users} />
              <StatCard title="Dept. Revenue" value="$4,820 USD" change="+8.4%" isPositive={true} label="Minggu ini" icon={BarChart3} />
              <StatCard title="Surcharge Rate" value="Normal" change="0%" isPositive={true} label="No Peak Surcharge" icon={Percent} />
            </div>

            {/* Architectural Layout mockups */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                  Trip Ingress Funnel Flow
                </h4>
                <div className="space-y-3 pt-2">
                  {[
                    { step: '1. Booking Ingress', status: '8 Pending Order', color: 'bg-amber-500/20 text-amber-400' },
                    { step: '2. Driver & Vehicle Assign', status: '12 Confirmed / Ready', color: 'bg-indigo-500/20 text-indigo-400' },
                    { step: '3. active trip transit', status: '6 Trips On Road', color: 'bg-emerald-500/20 text-emerald-400' },
                    { step: '4. invoice settlement', status: '4 Paid/Settled via Midtrans', color: 'bg-teal-500/20 text-teal-400' }
                  ].map((x, i) => (
                    <div key={i} className={`flex justify-between items-center p-3 rounded-xl ${theme.innerCard} border`}>
                      <span className="text-xs font-bold uppercase tracking-wide">{x.step}</span>
                      <span className={`text-[10px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full ${x.color}`}>
                        {x.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                  Operational System Log (Mocked)
                </h4>
                <div className="space-y-2 font-mono text-[10px] leading-relaxed pt-2">
                  <div className="text-emerald-400">[21:14:02] API WEBHOOK: Incoming booking payload accepted from SawahJaya-Client-SPA</div>
                  <div className="text-amber-500">[21:15:33] SYSTEM: Checking available vehicle capacity for Car Rental schedule #CR-904</div>
                  <div className="text-neutral-400">[21:15:58] NOTIFICATION: Email invoice dispatched to user sophie.laurent@yahoo.fr</div>
                  <div className="text-neutral-500">[21:16:10] CRON: Auto-checked tour availability calendars. 0 conflicts found.</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'management':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">MANAGEMENT WORKSPACE</h3>
                <p className={`text-xs ${theme.textSecondary}`}>Inventarisasi, penambahan catalog, dan pengelolaan entitas backend {moduleName}.</p>
              </div>
              <button 
                onClick={() => triggerToast(`Aksi Daftar Entitas Baru di ${moduleName} Terpicu (Placeholder)`)}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-4 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <span>+ Daftarkan Katalog Baru</span>
              </button>
            </div>

            {/* Table Mockup */}
            <div className={`${theme.card} border rounded-2xl overflow-hidden`}>
              <div className={`p-4 border-b ${theme.border} flex flex-col sm:flex-row justify-between items-center gap-3`}>
                <div className="relative w-full sm:w-64">
                  <Search className={`absolute left-3.5 top-2.5 h-4 w-4 ${theme.textMuted}`} />
                  <input 
                    type="text" 
                    placeholder="Cari entitas..." 
                    className={`w-full ${theme.input} pl-10 pr-4 py-2 text-xs rounded-xl focus:outline-none focus:border-amber-500 border`} 
                  />
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <span className={`text-[10px] font-bold ${theme.textSecondary}`}>Urutkan:</span>
                  <select className={`text-xs px-3 py-1.5 rounded-xl border ${theme.input} focus:outline-none focus:border-amber-500`}>
                    <option>Terbaru didaftarkan</option>
                    <option>Nama A - Z</option>
                    <option>Rating Tertinggi</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`bg-neutral-900/40 text-neutral-400 font-bold uppercase text-[9px] tracking-widest border-b ${theme.border}`}>
                    <tr>
                      <th className="p-4">KODE ID</th>
                      <th className="p-4">NAMA ENTITAS</th>
                      <th className="p-4">DURASI / KAPASITAS</th>
                      <th className="p-4">HARGA DASAR</th>
                      <th className="p-4">RATING / KONDISI</th>
                      <th className="p-4 text-right">TINDAKAN</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.borderSubtle}`}>
                    {[
                      { id: `${moduleName.slice(0,2).toUpperCase()}-101`, name: `Premium Luxury ${moduleName} Pack A`, extra: 'Full Day / Max 6 Pax', price: '$89 / Rp 1.350.000', rating: '⭐ 4.9 Superb' },
                      { id: `${moduleName.slice(0,2).toUpperCase()}-102`, name: `Express Daily ${moduleName} Pack B`, extra: 'Half Day / Max 4 Pax', price: '$49 / Rp 750.000', rating: '⭐ 4.8 Excellent' },
                      { id: `${moduleName.slice(0,2).toUpperCase()}-103`, name: `Elite Executive ${moduleName} Special`, extra: '2 Days / VIP Dedicated', price: '$199 / Rp 3.000.000', rating: '⭐ 5.0 Platinum' }
                    ].map((row, idx) => (
                      <tr key={idx} className={theme.hover}>
                        <td className="p-4 font-mono font-bold text-amber-500">{row.id}</td>
                        <td className="p-4 font-extrabold">{row.name}</td>
                        <td className={`p-4 ${theme.textSecondary}`}>{row.extra}</td>
                        <td className="p-4 font-mono font-bold text-emerald-500">{row.price}</td>
                        <td className="p-4 font-bold">{row.rating}</td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => triggerToast(`Ubah katalog ${row.id} terpicu`)} className={`p-1.5 rounded-lg border ${theme.border} ${theme.hover} text-amber-500 cursor-pointer`} title="Edit">
                              <Settings className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => triggerToast(`Hapus katalog ${row.id} terpicu`)} className={`p-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 cursor-pointer`} title="Hapus">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'booking':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">BOOKING MANIFEST DATABASE</h3>
                <p className={`text-xs ${theme.textSecondary}`}>Pantau, koordinasikan, dan jadwalkan keberangkatan pesanan {moduleName}.</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => triggerToast('Sinkronisasi Jadwal Terpicu')} className={`p-2.5 rounded-xl border ${theme.border} ${theme.hover} text-neutral-400 hover:text-white transition-all cursor-pointer`}>
                  <RefreshCw className="h-4 w-4" />
                </button>
                <button onClick={() => triggerToast('Ekspor manifest terpicu')} className="bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 font-black text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5">
                  <Download className="h-4 w-4" />
                  <span>Unduh Manifest</span>
                </button>
              </div>
            </div>

            {/* Simulated Booking list */}
            <div className="space-y-3">
              {[
                { bid: `SJ-${moduleName.slice(0,1).toUpperCase()}B-9810`, customer: 'James Bond', date: '2026-07-15', guests: '2 Pax', driver: 'Made Wijaya', status: 'Pending Approval', statusColor: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
                { bid: `SJ-${moduleName.slice(0,1).toUpperCase()}B-9811`, customer: 'Sophie Laurent', date: '2026-07-16', guests: '4 Pax', driver: 'Budi Santoso', status: 'Allocated & Confirmed', statusColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
                { bid: `SJ-${moduleName.slice(0,1).toUpperCase()}B-9812`, customer: 'Hendra Wijaya', date: '2026-07-18', guests: '5 Pax', driver: 'Agus Setiawan', status: 'Completed', statusColor: 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20' }
              ].map((b, idx) => (
                <div key={idx} className={`${theme.card} border rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-neutral-700 transition-all`}>
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0 font-black text-xs font-mono">
                      {idx + 1}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-amber-500">{b.bid}</span>
                        <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border ${b.statusColor}`}>{b.status}</span>
                      </div>
                      <h4 className="text-sm font-black tracking-tight">{b.customer}</h4>
                      <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${theme.textSecondary}`}>
                        <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {b.date}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {b.guests}</span>
                        <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> Supir: {b.driver}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto justify-end pt-3 md:pt-0 border-t md:border-t-0 border-neutral-850">
                    <button onClick={() => triggerToast(`Alokasi Driver/Vehicle untuk ${b.bid}`)} className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.hover} text-xs font-bold cursor-pointer`}>
                      Ubah Penugasan
                    </button>
                    <button onClick={() => triggerToast(`Setujui booking ${b.bid}`)} className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-extrabold cursor-pointer">
                      Selesai / Setuju
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'customer':
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">DEPT. CUSTOMER DIRECTORY</h3>
              <p className={`text-xs ${theme.textSecondary}`}>Database pelanggan VIP dan segmen pasar loyalitas khusus layanan {moduleName}.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: 'Alex Carter', email: 'alex.carter@gmail.com', phone: '+61 412 345 678', badge: 'Platinum VIP', trips: 12 },
                { name: 'Sophie Laurent', email: 'sophie@yahoo.fr', phone: '+33 612 3456', badge: 'Gold Member', trips: 4 },
                { name: 'Hendra Wijaya', email: 'hendra@gmail.com', phone: '+62 812-9900-1122', badge: 'Silver Member', trips: 2 }
              ].map((c, idx) => (
                <div key={idx} className={`${theme.card} border rounded-2xl p-5 space-y-4`}>
                  <div className="flex justify-between items-start">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-neutral-800 to-neutral-900 border border-neutral-800 flex items-center justify-center font-black text-amber-500 font-mono">
                      {c.name.slice(0,2).toUpperCase()}
                    </div>
                    <span className="text-[9px] font-mono font-black bg-amber-500/10 border border-amber-500/20 text-amber-500 px-2 py-0.5 rounded-full">
                      {c.badge}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-black tracking-tight">{c.name}</h4>
                    <p className={`text-[11px] font-mono ${theme.textSecondary}`}>{c.email}</p>
                    <p className={`text-[11px] font-mono ${theme.textSecondary}`}>{c.phone}</p>
                  </div>
                  <div className="pt-3 border-t border-neutral-850 flex justify-between items-center text-[10px] font-bold">
                    <span className={theme.textSecondary}>Riwayat Pesanan:</span>
                    <span className="text-amber-500">{c.trips} Booking Berhasil</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'payment':
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">PAYMENT &amp; TRANSACTION AUDIT</h3>
              <p className={`text-xs ${theme.textSecondary}`}>Pelacakan mutasi masuk, webhook status Midtrans, dan verifikasi manual finansial {moduleName}.</p>
            </div>

            <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
              <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2 flex justify-between items-center">
                <span>Webhook Receiver Logs</span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </h4>
              <div className="space-y-2.5 font-mono text-[10px] bg-neutral-950 p-4 rounded-xl border border-neutral-850 text-neutral-400">
                <div className="text-emerald-400">[2026-07-11 21:10] MIDTRANS-POST: payload signature key validated for order-121. Status: settled.</div>
                <div className="text-neutral-500">[2026-07-11 21:12] SYSTEM: DB update succeeded. Flagged booking as PAID.</div>
                <div className="text-amber-400">[2026-07-11 21:14] MIDTRANS-POST: settlement webhook received for order-122. Processing...</div>
              </div>
            </div>

            {/* List of payments */}
            <div className={`${theme.card} border rounded-2xl overflow-hidden`}>
              <table className="w-full text-left text-xs">
                <thead className={`bg-neutral-900/40 text-neutral-400 font-bold uppercase text-[9px] tracking-widest border-b ${theme.border}`}>
                  <tr>
                    <th className="p-4">TANGGAL</th>
                    <th className="p-4">INVOICE ID</th>
                    <th className="p-4">METODE BAYAR</th>
                    <th className="p-4">NILAI TRANSKASI</th>
                    <th className="p-4">STATUS WEBHOOK</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${theme.borderSubtle}`}>
                  {[
                    { date: '2026-07-11 21:05', inv: 'INV-CR-90412', method: 'Midtrans QRIS', val: 'IDR 1.500.000', status: 'Settled (Success)', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
                    { date: '2026-07-11 20:30', inv: 'INV-CR-90411', method: 'Virtual Account BCA', val: 'IDR 750.000', status: 'Settled (Success)', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
                    { date: '2026-07-11 19:15', inv: 'INV-CR-90410', method: 'Credit Card (Stripe)', val: 'IDR 3.000.000', status: 'Pending', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' }
                  ].map((p, i) => (
                    <tr key={i} className={theme.hover}>
                      <td className={`p-4 font-mono ${theme.textSecondary}`}>{p.date}</td>
                      <td className="p-4 font-mono font-bold text-amber-500">{p.inv}</td>
                      <td className="p-4 font-bold">{p.method}</td>
                      <td className="p-4 font-mono font-black text-emerald-500">{p.val}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded border ${p.color}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'finance':
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">DEPARTMENTAL LEDGER &amp; COST REVENUE</h3>
              <p className={`text-xs ${theme.textSecondary}`}>Pemetaan omset kotor, pengeluaran supir, bahan bakar, komisi pemandu, dan estimasi keuntungan bersih {moduleName}.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`${theme.card} border rounded-2xl p-5 bg-emerald-500/5 border-emerald-500/10`}>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">ESTIMASI OMSET KOTOR</span>
                <h4 className="text-xl font-mono font-black text-emerald-400 mt-2">IDR 48.950.000</h4>
                <p className={`text-[10px] ${theme.textSecondary} mt-1`}>Berdasarkan data booking sukses</p>
              </div>
              <div className={`${theme.card} border rounded-2xl p-5 bg-rose-500/5 border-rose-500/10`}>
                <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">OPERATIONAL EXPENSES</span>
                <h4 className="text-xl font-mono font-black text-rose-400 mt-2">IDR 12.400.000</h4>
                <p className={`text-[10px] ${theme.textSecondary} mt-1`}>Supir + bensin + guide fee</p>
              </div>
              <div className={`${theme.card} border rounded-2xl p-5 bg-amber-500/5 border-amber-500/10`}>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">ESTIMASI PROFIT BERSIH</span>
                <h4 className="text-xl font-mono font-black text-amber-400 mt-2">IDR 36.550.000</h4>
                <p className={`text-[10px] ${theme.textSecondary} mt-1`}>Sirkulasi kas terakumulasi</p>
              </div>
            </div>

            {/* Simulated Balance Sheet diagram */}
            <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
              <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                Operational Cost Allocation Breakdown
              </h4>
              <div className="space-y-4 pt-2">
                {[
                  { label: 'Supir & Crew Salary Allocation', percentage: '45%', value: 'IDR 5.580.000', color: 'bg-amber-500' },
                  { label: 'Bahan Bakar & Tol Allowance', percentage: '30%', value: 'IDR 3.720.000', color: 'bg-indigo-500' },
                  { label: 'Asset Depreciation & Maintenance Reserve', percentage: '15%', value: 'IDR 1.860.000', color: 'bg-rose-500' },
                  { label: 'Internal Office Coordination Tax', percentage: '10%', value: 'IDR 1.240.000', color: 'bg-emerald-500' }
                ].map((x, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold">{x.label}</span>
                      <span className="font-mono font-bold text-amber-500">{x.value} ({x.percentage})</span>
                    </div>
                    <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden">
                      <div className={`h-full ${x.color}`} style={{ width: x.percentage }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">ANALYTICS &amp; EXPORT HUB</h3>
              <p className={`text-xs ${theme.textSecondary}`}>Unduh dan buat kompilasi berkas laporan untuk direktur eksekutif Sawah Jaya Trans.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4 flex flex-col justify-between`}>
                <div className="space-y-2">
                  <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <FileCheck className="h-5 w-5" />
                  </div>
                  <h4 className="text-sm font-black uppercase tracking-wider font-mono">Laporan Manifest Lengkap</h4>
                  <p className={`text-xs ${theme.textSecondary}`}>
                    Menyimpan data seluruh wisatawan, rincian kontak, nomor jemputan, dan driver dalam kurun waktu tertentu.
                  </p>
                </div>
                <button 
                  onClick={() => triggerToast('Ekspor Laporan PDF berhasil disimulasikan')}
                  className="w-full py-2.5 rounded-xl border border-neutral-850 hover:bg-neutral-800 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4"
                >
                  <Download className="h-4 w-4 text-amber-500" />
                  <span>Ekspor PDF Manifest</span>
                </button>
              </div>

              <div className={`${theme.card} border rounded-2xl p-6 space-y-4 flex flex-col justify-between`}>
                <div className="space-y-2">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h4 className="text-sm font-black uppercase tracking-wider font-mono">Buku Kas &amp; Ledger Omset</h4>
                  <p className={`text-xs ${theme.textSecondary}`}>
                    Rincian total tagihan nominal masuk, komisi guide, potongan fee Midtrans, dan keuntungan bersih terhitung.
                  </p>
                </div>
                <button 
                  onClick={() => triggerToast('Ekspor Buku Kas Excel berhasil disimulasikan')}
                  className="w-full py-2.5 rounded-xl border border-neutral-850 hover:bg-neutral-800 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4"
                >
                  <Download className="h-4 w-4 text-emerald-400" />
                  <span>Unduh XLS Cash Ledger</span>
                </button>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-mono text-amber-500">MODULE CONFIGURATION &amp; SETTINGS</h3>
              <p className={`text-xs ${theme.textSecondary}`}>Ubah parameter harga, threshold kuota, jadwal surcharge musim puncak, dan webhook token {moduleName}.</p>
            </div>

            <div className={`${theme.card} border rounded-2xl p-6 space-y-6`}>
              <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                Operational Rules Definition
              </h4>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-neutral-500 uppercase tracking-wider">Kapasitas Maksimal Harian</label>
                    <input type="number" defaultValue="20" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500`} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-neutral-500 uppercase tracking-wider">Minimal Reservasi (Hari-H)</label>
                    <input type="number" defaultValue="1" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500`} />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-neutral-500 uppercase tracking-wider block">Aturan Pembatalan Otomatis (Jam Kosong)</label>
                  <select className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500`}>
                    <option>Batalkan jika belum bayar dalam 2 Jam</option>
                    <option>Batalkan jika belum bayar dalam 12 Jam</option>
                    <option>Tidak ada pembatalan otomatis</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-neutral-850 flex justify-end">
                  <button onClick={() => triggerToast('Pengaturan Konfigurasi Disimpan')} className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer">
                    <Save className="h-4 w-4" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen flex ${theme.bg} transition-colors duration-300 font-sans`}>
      {/* Dynamic Toast Alert (Prinstine custom component) */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 right-6 z-50 max-w-sm w-full p-4 rounded-2xl shadow-2xl border flex items-center gap-3.5 bg-neutral-900 border-amber-500/30 text-amber-100 ring-1 ring-amber-500/20 backdrop-blur-xl"
          >
            <div className="shrink-0 p-1 rounded-full bg-amber-500/10 text-amber-500">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <p className="text-xs font-bold leading-tight">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- COLLAPSIBLE SIDEBAR --- */}
      <aside 
        className={`${theme.sidebar} border-r min-h-screen flex flex-col justify-between transition-all duration-300 z-30 sticky top-0 ${
          sidebarCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        <div className="flex-grow overflow-y-auto no-scrollbar py-6 px-4 space-y-6">
          {/* Header Identity */}
          <div className="flex items-center justify-between border-b border-neutral-850 border-dashed pb-5">
            {!sidebarCollapsed ? (
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-neutral-950 shadow-md">
                  <ShieldCheck className="h-5 w-5 stroke-[2.5]" />
                </div>
                <div>
                  <h1 className="text-xs font-black tracking-widest font-mono">SAWAH JAYA</h1>
                  <span className="text-[9px] font-mono bg-amber-500/10 text-amber-400 font-extrabold px-1.5 py-0.5 rounded border border-amber-500/20 block mt-0.5">
                    ADMIN GATE v2.0
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-neutral-950 mx-auto shadow-md">
                <ShieldCheck className="h-5 w-5 stroke-[2.5]" />
              </div>
            )}

            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:flex p-1.5 rounded-lg bg-neutral-950/20 border border-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
            >
              {sidebarCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Navigation Menus */}
          <nav className="space-y-6">
            {/* Category: Dashboard */}
            <div className="space-y-1.5">
              {!sidebarCollapsed && (
                <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest px-2.5">
                  Overview
                </span>
              )}
              <button
                onClick={() => {
                  setActiveModule('dashboard');
                  setActiveSubTab('dashboard');
                }}
                className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
                  activeModule === 'dashboard' 
                    ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500 font-extrabold' 
                    : `text-neutral-400 hover:text-white ${theme.hover} border border-transparent`
                }`}
              >
                <LayoutDashboard className="h-4.5 w-4.5" />
                {!sidebarCollapsed && <span className="truncate flex-grow text-left">Dashboard</span>}
              </button>
            </div>

            {/* Category: Business Management */}
            <div className="space-y-1.5">
              {!sidebarCollapsed && (
                <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest px-2.5">
                  Business Channels
                </span>
              )}
              <div className="space-y-1">
                {[
                  { id: 'tours', label: 'Tour Packages', icon: Compass },
                  { id: 'airport', label: 'Airport Transfer', icon: Globe },
                  { id: 'taxi', label: 'Taxi Service', icon: MapPin },
                  { id: 'rental', label: 'Car Rental', icon: Truck }
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  
                  const subTabs = item.id === 'tours' ? [
                    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
                    { id: 'management', label: 'Katalog & Paket', icon: Layers },
                    { id: 'schedule', label: 'Jadwal & Crew', icon: CalendarDays },
                    { id: 'booking', label: 'Daftar Booking', icon: ClipboardList },
                    { id: 'customer', label: 'Database Tamu', icon: Users },
                    { id: 'payment', label: 'Status Pembayaran', icon: CreditCard },
                    { id: 'finance', label: 'Keuangan Ledger', icon: DollarSign },
                    { id: 'reports', label: 'Unduh Laporan', icon: FileText },
                    { id: 'settings', label: 'Pengaturan Aturan', icon: Settings }
                  ] : item.id === 'airport' ? [
                    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
                    { id: 'management', label: 'Daftar Rute & Harga', icon: Layers },
                    { id: 'schedule', label: 'Koordinasi Penerbangan', icon: CalendarDays },
                    { id: 'booking', label: 'Penjemputan Flight', icon: ClipboardList },
                    { id: 'customer', label: 'Profil Penumpang', icon: Users },
                    { id: 'payment', label: 'Mutasi Midtrans', icon: CreditCard },
                    { id: 'finance', label: 'Ledger Operasional', icon: DollarSign },
                    { id: 'reports', label: 'Cetak Manifest', icon: FileText },
                    { id: 'settings', label: 'Aturan Flight Surcharge', icon: Settings }
                  ] : item.id === 'taxi' ? [
                    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
                    { id: 'management', label: 'Zona & Tarif', icon: Layers },
                    { id: 'booking', label: 'Dispatch Order', icon: ClipboardList },
                    { id: 'customer', label: 'Database Penumpang', icon: Users },
                    { id: 'payment', label: 'Verifikasi Transaksi', icon: CreditCard },
                    { id: 'finance', label: 'Bagi Hasil Supir', icon: DollarSign },
                    { id: 'reports', label: 'Ekspor Jurnal', icon: FileText },
                    { id: 'settings', label: 'Aturan Dispatcher', icon: Settings }
                  ] : item.id === 'rental' ? [
                    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
                    { id: 'management', label: 'Manajemen Mobil', icon: Layers },
                    { id: 'booking', label: 'Sewa Aktif', icon: ClipboardList },
                    { id: 'customer', label: 'Profil Penyewa', icon: Users },
                    { id: 'payment', label: 'Pembayaran Sewa', icon: CreditCard },
                    { id: 'finance', label: 'Ledger Maintenance', icon: DollarSign },
                    { id: 'reports', label: 'Unduh Audit', icon: FileText },
                    { id: 'settings', label: 'Konfigurasi Deposit', icon: Settings }
                  ] : [];

                  return (
                    <div key={item.id} className="space-y-1">
                      <button
                        onClick={() => {
                          setActiveModule(item.id as any);
                          setActiveSubTab('dashboard');
                          if (sidebarCollapsed) {
                            setSidebarCollapsed(false);
                          }
                        }}
                        className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
                          isActive 
                            ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500 font-extrabold' 
                            : `text-neutral-400 hover:text-white ${theme.hover} border border-transparent`
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5 shrink-0" />
                        {!sidebarCollapsed && (
                          <span className="truncate flex-grow text-left">
                            {item.label}
                          </span>
                        )}
                      </button>
                      
                      {isActive && !sidebarCollapsed && (
                        <div className="pl-4 ml-4 border-l border-neutral-800 space-y-0.5 mt-1">
                          {subTabs.map((sub) => {
                            const SubIcon = sub.icon;
                            const isSubActive = activeSubTab === sub.id;
                            return (
                              <button
                                key={sub.id}
                                onClick={() => {
                                  setActiveSubTab(sub.id as any);
                                  triggerToast(`Beralih ke tab ${sub.label}`);
                                }}
                                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-left ${
                                  isSubActive
                                    ? 'text-amber-500 font-black bg-amber-500/5'
                                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/30'
                                }`}
                              >
                                <SubIcon className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{sub.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category: Website CMS */}
            <div className="space-y-1.5">
              {!sidebarCollapsed && (
                <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest px-2.5">
                  Content Management
                </span>
              )}
              <button
                onClick={() => {
                  setActiveModule('cms');
                  setActiveCmsTab('hero');
                }}
                className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
                  activeModule === 'cms' 
                    ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500 font-extrabold' 
                    : `text-neutral-400 hover:text-white ${theme.hover} border border-transparent`
                }`}
              >
                <ClipboardList className="h-4.5 w-4.5" />
                {!sidebarCollapsed && <span className="truncate flex-grow text-left">Website CMS</span>}
              </button>
            </div>

            {/* Category: Account / Profile */}
            <div className="space-y-1.5">
              {!sidebarCollapsed && (
                <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest px-2.5">
                  Security &amp; Account
                </span>
              )}
              <button
                onClick={() => {
                  setActiveModule('account');
                  setActiveAccountTab('profile');
                }}
                className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
                  activeModule === 'account' 
                    ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500 font-extrabold' 
                    : `text-neutral-400 hover:text-white ${theme.hover} border border-transparent`
                }`}
              >
                <Settings className="h-4.5 w-4.5" />
                {!sidebarCollapsed && <span className="truncate flex-grow text-left">Account</span>}
              </button>
            </div>
          </nav>
        </div>

        {/* User Identity / Exit Portal */}
        <div className="p-4 border-t border-neutral-850 space-y-2">
          {!sidebarCollapsed && (
            <div className={`p-3 rounded-xl ${theme.innerCard} border flex items-center gap-2.5`}>
              <div className="h-8 w-8 rounded-lg bg-amber-500 flex items-center justify-center text-neutral-950 font-black text-xs">
                SJT
              </div>
              <div className="overflow-hidden">
                <h5 className="text-[11px] font-bold text-neutral-200 truncate">Administrator</h5>
                <span className="text-[9px] text-neutral-500 block truncate">sawahjaya@gmail.com</span>
              </div>
            </div>
          )}
          <button 
            onClick={() => setPage('home')}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-300 border border-transparent hover:bg-rose-500/10 cursor-pointer`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Keluar Portal</span>}
          </button>
        </div>
      </aside>

      {/* --- MAIN FRAMEWORK CONTENT AREA --- */}
      <div className="flex-grow flex flex-col min-h-screen relative overflow-hidden">
        
        {/* --- STICKY TOP NAVIGATION --- */}
        <header className={`sticky top-0 z-20 ${theme.header} border-b backdrop-blur-md px-8 py-4 flex items-center justify-between`}>
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className={theme.textMuted}>PORTAL ADMIN</span>
            <ChevronRight className="h-3.5 w-3.5 text-neutral-600" />
            <span className="text-amber-500 uppercase font-bold tracking-wider">{activeModule}</span>
            {activeModule !== 'dashboard' && activeModule !== 'cms' && activeModule !== 'account' && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-neutral-600" />
                <span className={`${theme.textSecondary} uppercase font-bold`}>{activeSubTab}</span>
              </>
            )}
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-4">
            {/* Search Bar Placeholder */}
            <div className="relative hidden sm:block">
              <Search className={`absolute left-3.5 top-2.5 h-4 w-4 ${theme.textMuted}`} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari manifest / parameter..." 
                className={`w-48 md:w-64 ${theme.input} pl-10 pr-4 py-2 text-xs rounded-xl focus:outline-none focus:border-amber-500 border transition-all`} 
              />
            </div>

            {/* Dark/Light Theme Switcher */}
            <button 
              onClick={() => {
                setIsDark(!isDark);
                triggerToast(`Mengubah ke ${!isDark ? 'Tema Gelap' : 'Tema Terang'}`);
              }}
              className={`p-2 rounded-xl border ${theme.border} ${theme.hover} text-neutral-400 hover:text-white transition-all cursor-pointer`}
              title="Ganti Tema Visual"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-neutral-500" />}
            </button>

            {/* Notifications Placeholder */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileDropdown(false);
                  if (notificationCount > 0) setNotificationCount(0);
                }}
                className={`p-2 rounded-xl border ${theme.border} ${theme.hover} text-neutral-400 hover:text-white transition-all cursor-pointer relative`}
              >
                <Bell className="h-4 w-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-rose-500 text-white rounded-full text-[8px] font-black flex items-center justify-center animate-pulse">
                    {notificationCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`absolute right-0 mt-2 w-80 rounded-2xl border ${theme.card} shadow-2xl p-4 space-y-3 z-30`}
                  >
                    <div className="flex justify-between items-center border-b border-neutral-850 pb-2">
                      <span className="text-xs font-black uppercase tracking-wider font-mono text-amber-500">Notifikasi Sistem</span>
                      <button onClick={() => setShowNotifications(false)} className={`text-neutral-500 ${theme.hover} p-1 rounded-lg`}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                      {[
                        { title: 'Pembayaran Diterima', desc: 'Tour #SJ-TB-9811 telah terbayar lunas via Midtrans.', time: '5m yang lalu' },
                        { title: 'Alokasi Otomatis Supir', desc: 'Supir "Made Wijaya" berhasil dialokasikan ke Rental #SJ-RB-4410.', time: '12m yang lalu' },
                        { title: 'Pembaruan Katalog Wisata', desc: 'Admin Sawah Jaya memperbarui harga promo tur Uluwatu Sunset.', time: '1h yang lalu' }
                      ].map((n, i) => (
                        <div key={i} className={`p-2.5 rounded-xl ${theme.innerCard} border space-y-1`}>
                          <h6 className="text-[11px] font-black">{n.title}</h6>
                          <p className={`text-[10px] ${theme.textSecondary} leading-normal`}>{n.desc}</p>
                          <span className="text-[8px] font-mono font-bold text-neutral-500 block mt-1">{n.time}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown Placeholder */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowProfileDropdown(!showProfileDropdown);
                  setShowNotifications(false);
                }}
                className={`flex items-center gap-2 border ${theme.border} ${theme.hover} rounded-xl px-3 py-1.5 transition-all text-left cursor-pointer`}
              >
                <div className="h-6 w-6 rounded-lg bg-amber-500 flex items-center justify-center text-neutral-950 font-black text-[10px] font-mono">
                  AD
                </div>
                <span className="text-xs font-bold hidden md:inline">Admin Pusat</span>
                <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
              </button>

              <AnimatePresence>
                {showProfileDropdown && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`absolute right-0 mt-2 w-56 rounded-2xl border ${theme.card} shadow-2xl p-3 space-y-1.5 z-30`}
                  >
                    <div className="p-2 border-b border-neutral-850 text-xs">
                      <p className="font-black text-neutral-200">PT. Sawah Jaya Trans</p>
                      <span className="text-[9px] text-neutral-500 block font-mono">Role: Super Administrator</span>
                    </div>
                    <button 
                      onClick={() => {
                        setActiveModule('account');
                        setActiveAccountTab('profile');
                        setShowProfileDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold ${theme.hover} text-neutral-300 cursor-pointer`}
                    >
                      <User className="h-4 w-4 text-amber-500" />
                      <span>Profil Akun</span>
                    </button>
                    <button 
                      onClick={() => {
                        setActiveModule('account');
                        setActiveAccountTab('password');
                        setShowProfileDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold ${theme.hover} text-neutral-300 cursor-pointer`}
                    >
                      <LockKeyhole className="h-4 w-4 text-amber-500" />
                      <span>Ubah Sandi</span>
                    </button>
                    <div className="border-t border-neutral-850 pt-1.5 mt-1.5">
                      <button 
                        onClick={() => {
                          setShowProfileDropdown(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* --- MAIN PAGE VIEW ROUTER --- */}
        <main className="flex-grow p-8 overflow-y-auto no-scrollbar space-y-8 z-10">
          
          <AnimatePresence mode="wait">
            {/* 1. VIEW: GLOBAL CENTRAL DASHBOARD */}
            {activeModule === 'dashboard' && (
              <motion.div 
                key="central-dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Banner Greeting */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
                      <span>Dasbor Analitik Pusat Sawah Jaya</span>
                      <span className="text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                        ● Live Node Online
                      </span>
                    </h2>
                    <p className={`text-xs ${theme.textSecondary}`}>
                      Ringkasan data analitik terpadu dari seluruh kanal bisnis taksi, tur, rental, dan penjemputan bandara.
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2.5 text-xs font-bold font-mono">
                    <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                      <CalendarDays className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <span className={`${theme.textSecondary} block text-[10px]`}>TANGGAL HARI INI (UTC)</span>
                      <span>2026-07-11</span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Key Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard title="Total Bookings" value="184 Orders" change="+14.2%" isPositive={true} label="Bulan ini" icon={ClipboardList} />
                  <StatCard title="Total Revenue" value="$24,950 USD" change="+18.5%" isPositive={true} label="vs bulan lalu" icon={BarChart3} />
                  <StatCard title="Pending Orders" value="8 Request" change="High Alert" isPositive={false} label="Butuh Persetujuan" icon={AlertTriangle} />
                  <StatCard title="Active Customers" value="92 VIP Members" change="+6.4%" isPositive={true} label="Klien Baru Terdaftar" icon={Users} />
                </div>

                {/* Business Channel Partition Overview */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                    <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                      Distribusi Transaksi per Divisi (Bulan Berjalan)
                    </h4>
                    <div className="space-y-4 pt-2">
                      {[
                        { name: '1. Tour Packages Operation (SJT-Tour)', revenue: 'IDR 145.000.000', percentage: '45%' },
                        { name: '2. Airport Transfer Service (SJT-Airport)', revenue: 'IDR 80.600.000', percentage: '25%' },
                        { name: '3. Daily Car Rental Hub (SJT-Rental)', revenue: 'IDR 64.500.000', percentage: '20%' },
                        { name: '4. City Taxi Dispatcher (SJT-Taxi)', revenue: 'IDR 32.250.000', percentage: '10%' }
                      ].map((c, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-extrabold">{c.name}</span>
                            <span className="font-mono font-bold text-neutral-400">{c.revenue} ({c.percentage})</span>
                          </div>
                          <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500" style={{ width: c.percentage }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                    <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                      Sistem Log Koordinasi Unit Pusat
                    </h4>
                    <div className="space-y-3 pt-2 text-[11px] font-mono leading-relaxed text-neutral-400">
                      <div className="flex gap-2 text-amber-500 font-bold">
                        <span>[21:00:01]</span>
                        <span>SYSTEM: Central RBAC policy initialized. Super Administrator role authenticated.</span>
                      </div>
                      <div className="flex gap-2">
                        <span>[21:03:14]</span>
                        <span>DATABASE: Succesfully backup to smartjourney_cloud_replica cluster.</span>
                      </div>
                      <div className="flex gap-2 text-emerald-400">
                        <span>[21:10:45]</span>
                        <span>API: Payment webhook received from Midtrans for INV-SJ-T-1289 (settlement: success)</span>
                      </div>
                      <div className="flex gap-2 text-neutral-500">
                        <span>[21:14:12]</span>
                        <span>CRON: Scheduled automated billing reminders dispatched for 3 outstanding invoices.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. VIEWS: BUSINESS MANAGEMENT WORKSPACES (TOURS) */}
            {activeModule === 'tours' && (
              <motion.div 
                key="tours-module"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-left"
              >
                <div>
                  {renderModuleTabContent('Tour Packages')}
                </div>
              </motion.div>
            )}

            {/* 3. VIEWS: BUSINESS MANAGEMENT WORKSPACES (AIRPORT) */}
            {activeModule === 'airport' && (
              <motion.div 
                key="airport-module"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-left"
              >
                <div>
                  {renderModuleTabContent('Airport Transfer')}
                </div>
              </motion.div>
            )}

            {/* 4. VIEWS: BUSINESS MANAGEMENT WORKSPACES (TAXI) */}
            {activeModule === 'taxi' && (
              <motion.div 
                key="taxi-module"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-left"
              >
                <div>
                  {renderModuleTabContent('Taxi Service')}
                </div>
              </motion.div>
            )}

            {/* 5. VIEWS: BUSINESS MANAGEMENT WORKSPACES (RENTAL) */}
            {activeModule === 'rental' && (
              <motion.div 
                key="rental-module"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-left"
              >
                <div>
                  {renderModuleTabContent('Car Rental')}
                </div>
              </motion.div>
            )}

            {/* 6. VIEW: WEBSITE CMS */}
            {activeModule === 'cms' && (
              <motion.div 
                key="website-cms"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl font-black tracking-tight font-mono text-amber-500">WEBSITE CMS INTERFACE</h2>
                  <p className={`text-xs ${theme.textSecondary}`}>
                    Kelola materi promosi, teks konten halaman depan, galeri foto, dan ulasan tamu pada website utama.
                  </p>
                </div>

                {/* Sub tabs for CMS */}
                <div className="flex gap-2 border-b border-neutral-850 pb-px overflow-x-auto no-scrollbar">
                  {[
                    { id: 'hero', label: 'Hero Banner & Tagline' },
                    { id: 'testimonials', label: 'Ulasan Tamu / Feedback' },
                    { id: 'about', label: 'Tentang Kami & Keunggulan' },
                    { id: 'contact', label: 'Informasi Kontak & Sosmed' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveCmsTab(tab.id as any);
                        triggerToast(`Membuka CMS: ${tab.label}`);
                      }}
                      className={`px-4 py-2 border-b-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        activeCmsTab === tab.id 
                          ? 'border-amber-500 text-amber-500 font-extrabold' 
                          : 'border-transparent text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Visual CMS configuration placeholders */}
                <div className={`${theme.card} border rounded-2xl p-6 space-y-6`}>
                  {activeCmsTab === 'hero' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500">Hero Section Settings</h4>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Judul Utama Tagline (Bahasa Indonesia)</label>
                          <input type="text" defaultValue="Sawah Jaya Trans: Solusi Wisata & Rental Bali Terpercaya" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Subtagline Deskripsi (Bahasa Inggris)</label>
                          <textarea rows={3} defaultValue="Explore the beauty of Bali with our professional chauffeur and guide services. Best prices guaranteed." className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Teks Tombol Aksi Utama</label>
                            <input type="text" defaultValue="Pesan Sekarang" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Gambar Slide Latar Belakang (URL)</label>
                            <input type="text" defaultValue="https://images.unsplash.com/photo-1537996194471-e657df975ab4" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeCmsTab === 'testimonials' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500">Customer Testimonial Grid Configuration</h4>
                      <p className={`text-[11px] ${theme.textSecondary}`}>Berikut adalah daftar ulasan terpilih yang akan ditampilkan di halaman utama.</p>
                      <div className="space-y-3">
                        {[
                          { name: 'Alex Carter (Australia)', comment: 'Excellent chauffeur service! Made took us to amazing local spots we never knew existed.', rating: '⭐⭐⭐⭐⭐' },
                          { name: 'Sophie Laurent (France)', comment: 'Budi was a fantastic driver. Very safe and knew all the short cuts around Denpasar.', rating: '⭐⭐⭐⭐⭐' }
                        ].map((t, i) => (
                          <div key={i} className={`p-4 rounded-xl ${theme.innerCard} border space-y-2`}>
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-extrabold">{t.name}</span>
                              <span className="font-mono text-amber-500">{t.rating}</span>
                            </div>
                            <p className={`text-xs italic ${theme.textSecondary}`}>"{t.comment}"</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeCmsTab === 'about' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500">About Us / Value Proposition CMS</h4>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Sejarah Singkat Perusahaan</label>
                          <textarea rows={4} defaultValue="Didirikan tahun 2020, PT. Sawah Jaya Trans didedikasikan untuk memberikan standar kenyamanan dan armada premium di Bali..." className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                        </div>
                      </div>
                    </div>
                  )}

                  {activeCmsTab === 'contact' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500">Global Contact / Footer Info</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Nomor WhatsApp Support Utama</label>
                          <input type="text" defaultValue="+62 813-1122-3344" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-neutral-500 uppercase">Alamat Email Korespondensi</label>
                          <input type="email" defaultValue="sawahjayagroup@gmail.com" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Save CMS Changes */}
                  <div className="pt-4 border-t border-neutral-850 flex justify-end">
                    <button 
                      onClick={() => triggerToast('Draf CMS Berhasil Disimpan (Placeholder)')}
                      className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>Publikasikan Perubahan</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 7. VIEW: ACCOUNT PAGE */}
            {activeModule === 'account' && (
              <motion.div 
                key="account-page"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl font-black tracking-tight font-mono text-amber-500">ACCOUNT SETTINGS &amp; PROFILE</h2>
                  <p className={`text-xs ${theme.textSecondary}`}>
                    Kelola profil personal, ganti kata sandi operasional, dan konfigurasi verifikasi keamanan akun.
                  </p>
                </div>

                {/* Sub tabs for Account */}
                <div className="flex gap-2 border-b border-neutral-850 pb-px overflow-x-auto no-scrollbar">
                  {[
                    { id: 'profile', label: 'Profil Saya' },
                    { id: 'password', label: 'Keamanan / Ganti Sandi' },
                    { id: 'logout', label: 'Keluar Sesi' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveAccountTab(tab.id as any);
                        triggerToast(`Tab Akun: ${tab.label}`);
                      }}
                      className={`px-4 py-2 border-b-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        activeAccountTab === tab.id 
                          ? 'border-amber-500 text-amber-500 font-extrabold' 
                          : 'border-transparent text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Avatar & Security badge */}
                  <div className={`${theme.card} border rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4`}>
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-neutral-950 font-black text-2xl font-mono shadow-xl ring-4 ring-amber-500/10">
                      AD
                    </div>
                    <div>
                      <h4 className="text-base font-black">Super Administrator</h4>
                      <p className={`text-xs ${theme.textSecondary} font-mono`}>sawahjayagroup@gmail.com</p>
                    </div>
                    <span className="text-[10px] font-mono font-black bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full uppercase">
                      ✓ verified staff
                    </span>
                  </div>

                  {/* Right Column: Dynamic Form panels */}
                  <div className={`lg:col-span-2 ${theme.card} border rounded-2xl p-6 space-y-6`}>
                    {activeAccountTab === 'profile' && (
                      <div className="space-y-4">
                        <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                          Profil Personal Informasi (Mockup)
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Nama Lengkap Staff</label>
                            <input type="text" defaultValue="Sawah Jaya Administrator" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">ID Karyawan</label>
                            <input type="text" defaultValue="SJT-2026-904" disabled className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs bg-neutral-900/50 cursor-not-allowed`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">No. Telepon WhatsApp</label>
                            <input type="text" defaultValue="+62 813-1122-3344" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Divisi Utama</label>
                            <input type="text" defaultValue="Central Operational Hub" disabled className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs bg-neutral-900/50 cursor-not-allowed`} />
                          </div>
                        </div>
                      </div>
                    )}

                    {activeAccountTab === 'password' && (
                      <div className="space-y-4">
                        <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                          Ubah Kode Sandi Akses Portal
                        </h4>
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Sandi Saat Ini</label>
                            <input type="password" placeholder="••••••••" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Sandi Baru</label>
                            <input type="password" placeholder="••••••••" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-neutral-500 uppercase">Konfirmasi Sandi Baru</label>
                            <input type="password" placeholder="••••••••" className={`w-full ${theme.input} border rounded-xl px-3 py-2 text-xs`} />
                          </div>
                        </div>
                      </div>
                    )}

                    {activeAccountTab === 'logout' && (
                      <div className="space-y-4">
                        <h4 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 border-b border-neutral-850 pb-2">
                          Keluar Sesi Portal Admin
                        </h4>
                        <p className={`text-xs ${theme.textSecondary} leading-relaxed`}>
                          Tutup koneksi browser dan amankan portal admin. Sesi cookie dan data state lokal akan di-clear secara aman.
                        </p>
                        <div className="pt-2">
                          <button 
                            onClick={handleLogout}
                            className="px-5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-500 hover:bg-rose-500/25 transition-all font-black text-xs cursor-pointer flex items-center gap-1.5"
                          >
                            <LogOut className="h-4 w-4" />
                            <span>Keluar Sekarang</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Footer Save changes trigger */}
                    {activeAccountTab !== 'logout' && (
                      <div className="pt-4 border-t border-neutral-850 flex justify-end">
                        <button 
                          onClick={() => triggerToast('Pengaturan Akun Berhasil Diperbarui (Placeholder)')}
                          className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black text-xs px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                        >
                          <Save className="h-4 w-4" />
                          <span>Simpan Profil Akun</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </main>

        {/* --- DYNAMIC METADATA FOOTER --- */}
        <footer className={`border-t ${theme.border} py-4 px-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-neutral-500 font-mono gap-2`}>
          <span>PT. Sawah Jaya Trans Sinergi © 2026 • Premium Admin Dashboard Framework</span>
          <div className="flex gap-4">
            <span>Uptime: 99.98%</span>
            <span>API Status: Operational</span>
            <span>Version: v2.0-SaaS-Skeleton</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
