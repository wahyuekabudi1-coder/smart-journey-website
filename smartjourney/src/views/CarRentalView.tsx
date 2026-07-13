import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { CITIES, VEHICLES } from '../data';
import { Car, MapPin, Calendar, Users, ArrowRight, ShieldCheck, CheckCircle2, Info, Briefcase, Fuel, Settings, User } from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';
import { motion, AnimatePresence } from 'motion/react';

export default function CarRentalView() {
  const { formatPrice } = useApp();

  // Booking states
  const [selectedRegion, setSelectedRegion] = useState<'Malang' | 'Bali' | null>(null);
  const [pickupCity, setPickupCity] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [durationDays, setDurationDays] = useState(1);
  const [withDriver, setWithDriver] = useState(true);
  
  const [showFares, setShowFares] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  const handleCalculateRental = (e: React.FormEvent) => {
    e.preventDefault();
    setShowFares(true);

    // Scroll smoothly to vehicle options
    setTimeout(() => {
      const el = document.getElementById('rental-car-selector');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const handleSelectCar = (car: any) => {
    // Base vehicle daily rate in USD and IDR
    const baseUSD = car.pricePerDay;
    const baseIDR = car.pricePerDayIDR;

    // Driver surcharge: $15 or Rp 200,000 per day
    const driverSurchargeUSD = withDriver ? 15 : 0;
    const driverSurchargeIDR = withDriver ? 200000 : 0;

    const finalDailyUSD = baseUSD + driverSurchargeUSD;
    const finalDailyIDR = baseIDR + driverSurchargeIDR;

    setSelectedBooking({
      serviceName: `Car Rental: ${car.name} (${withDriver ? 'Dengan Supir' : 'Lepas Kunci'})`,
      basePriceUSD: finalDailyUSD,
      basePriceIDR: finalDailyIDR,
      details: {
        pickupLocation: `${pickupAddress || 'Center Area'}, ${pickupCity}`,
        date: pickupDate || '2026-07-10',
        days: Number(durationDays),
        withDriver: withDriver,
        vehicleId: car.id,
        vehicleName: car.name,
      }
    });
  };

  if (!selectedRegion) {
    return (
      <div id="car-rental-view" className="bg-white text-neutral-800 min-h-screen pt-28 md:pt-32 lg:pt-36 pb-16 md:pb-24 animate-fade-in">
        {/* HERO GATING SELECTOR */}
        <section className="relative py-12 sm:py-20 bg-gradient-to-b from-neutral-50 to-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
            <div className="space-y-4 max-w-xl mx-auto animate-scale-up">
              <span className="inline-flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-600 uppercase tracking-wider font-mono">
                <Car className="h-4 w-4" />
                <span>Premium Private Rental</span>
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black leading-tight tracking-tight text-neutral-900">
                Pilih Wilayah <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700">
                  Rental Mobil Anda
                </span>
              </h1>
              <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed">
                Silakan pilih wilayah destinasi Anda untuk melihat daftar armada premium kami dan memulai perhitungan estimasi tarif sewa secara instan.
              </p>
            </div>

            {/* Split Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 max-w-3xl mx-auto">
              {/* Option Malang */}
              <button
                onClick={() => {
                  setSelectedRegion('Malang');
                  setPickupCity('Malang');
                }}
                className="group relative bg-neutral-900 text-white rounded-3xl p-6 sm:p-8 text-left border border-neutral-800 hover:border-amber-500/50 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between min-h-[220px]"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
                
                <div className="space-y-3">
                  <div className="h-11 w-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight group-hover:text-amber-400 transition-colors">Rental Mobil Malang</h3>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                      Sewa mobil premium lepas kunci atau dengan supir untuk wilayah Malang, Batu, dan sekitarnya.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-black text-amber-500 pt-4 mt-auto group-hover:translate-x-1 transition-transform">
                  <span>Lihat Unit &amp; Tarik Booking</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </button>

              {/* Option Bali */}
              <button
                onClick={() => {
                  setSelectedRegion('Bali');
                  setPickupCity('Denpasar (Bali)');
                }}
                className="group relative bg-neutral-900 text-white rounded-3xl p-6 sm:p-8 text-left border border-neutral-800 hover:border-amber-500/50 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between min-h-[220px]"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
                
                <div className="space-y-3">
                  <div className="h-11 w-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight group-hover:text-amber-400 transition-colors">Rental Mobil Bali</h3>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                      Sewa mobil premium lepas kunci atau dengan supir untuk wilayah Denpasar, Kuta, Seminyak, Ubud, dan sekitarnya.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-black text-amber-500 pt-4 mt-auto group-hover:translate-x-1 transition-transform">
                  <span>Lihat Unit &amp; Tarik Booking</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </button>
            </div>

            {/* Quick Benefits List */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-10 border-t border-neutral-200/80">
              <div className="text-center space-y-1">
                <span className="text-xs font-extrabold text-neutral-900 block">Supir Profesional</span>
                <span className="text-[10px] text-neutral-500">Berbahasa Inggris &amp; ramah</span>
              </div>
              <div className="text-center space-y-1">
                <span className="text-xs font-extrabold text-neutral-900 block">Unit Terawat</span>
                <span className="text-[10px] text-neutral-500">Selalu bersih dan harum</span>
              </div>
              <div className="text-center space-y-1">
                <span className="text-xs font-extrabold text-neutral-900 block">Lepas Kunci / Driver</span>
                <span className="text-[10px] text-neutral-500">Sistem sewa yang fleksibel</span>
              </div>
              <div className="text-center space-y-1">
                <span className="text-xs font-extrabold text-neutral-900 block">Layanan 24/7</span>
                <span className="text-[10px] text-neutral-500">Dukungan penuh di jalan</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div id="car-rental-view" className="bg-white text-neutral-800 min-h-screen pt-28 md:pt-32 lg:pt-36 pb-16 md:pb-24">
      
      {/* 1. HERO HEADER */}
      <section className="relative py-16 sm:py-24 bg-gradient-to-b from-neutral-50 to-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left pitch description */}
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-600 uppercase tracking-wider font-mono">
                <Car className="h-4 w-4" />
                <span>Premium Luxury Car Fleet</span>
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black leading-tight tracking-tight text-neutral-900">
                Premium Private <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700">
                  Car Rental Services
                </span>
              </h1>
              <p className="text-neutral-600 text-sm leading-relaxed max-w-md">
                Sewa mobil premium di Surabaya, Malang, Batu, dan seluruh Jawa Timur. Nikmati perjalanan nyaman dengan supir profesional berbahasa Inggris atau sistem lepas kunci dengan armada terbaru kami.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-2.5">
                  <div className="p-1 bg-amber-500/15 text-amber-600 rounded-lg mt-0.5">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-neutral-900 uppercase">Supir Tersertifikasi</h4>
                    <p className="text-[10px] text-neutral-500">Sopan, profesional &amp; tahu rute pariwisata</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="p-1 bg-amber-500/15 text-amber-600 rounded-lg mt-0.5">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-neutral-900 uppercase">Armada Terkini</h4>
                    <p className="text-[10px] text-neutral-500">Unit selalu bersih, wangi &amp; servis berkala</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Booking Engine Form card */}
            <div className="lg:col-span-7 bg-neutral-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="mb-6">
                <div className="flex justify-between items-center bg-amber-500/10 border border-amber-500/20 px-3.5 py-2 rounded-xl text-xs text-amber-500 font-bold mb-4 font-mono">
                  <span>📍 Wilayah: {selectedRegion === 'Malang' ? 'Malang & Batu' : 'Bali (Denpasar/Kuta/Ubud)'}</span>
                  <button 
                    type="button" 
                    onClick={() => {
                      setSelectedRegion(null);
                      setPickupCity('');
                      setShowFares(false);
                    }}
                    className="underline text-neutral-300 hover:text-white transition-all cursor-pointer font-sans"
                  >
                    Ubah Wilayah
                  </button>
                </div>
                <h3 className="text-xl font-bold">Cari Mobil Rental</h3>
                <p className="text-xs text-neutral-400 mt-1 font-medium">Estimasi harga sewa instan untuk wilayah pilihan Anda</p>
              </div>

              <form onSubmit={handleCalculateRental} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* City */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Kota Penjemputan
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500" />
                      <select
                        value={pickupCity}
                        onChange={(e) => setPickupCity(e.target.value)}
                        className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-amber-500 appearance-none font-bold"
                      >
                        {selectedRegion === 'Malang' ? (
                          <>
                            <option value="Malang" className="bg-neutral-800 text-white">Malang</option>
                            <option value="Batu" className="bg-neutral-800 text-white">Batu</option>
                          </>
                        ) : (
                          <option value="Denpasar (Bali)" className="bg-neutral-800 text-white">Denpasar (Bali)</option>
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Tanggal Mulai
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500" />
                      <input
                        type="date"
                        required
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Pickup Address */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Alamat Lengkap / Nama Hotel / Bandara
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={selectedRegion === 'Malang' ? "Contoh: Hotel/Stasiun Malang atau Villa di Batu" : "Contoh: Bandara Ngurah Rai, Seminyak, Kuta, atau Ubud"}
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500 placeholder-neutral-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Duration */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Durasi Sewa
                    </label>
                    <select
                      value={durationDays}
                      onChange={(e) => setDurationDays(Number(e.target.value))}
                      className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 10, 14, 30].map((days) => (
                        <option key={days} value={days}>
                          {days} Hari
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Driver Option */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Sistem Sewa
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setWithDriver(true)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                          withDriver
                            ? 'bg-amber-500 border-amber-500 text-neutral-950'
                            : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'
                        }`}
                      >
                        Dengan Supir
                      </button>
                      <button
                        type="button"
                        onClick={() => setWithDriver(false)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                          !withDriver
                            ? 'bg-amber-500 border-amber-500 text-neutral-950'
                            : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'
                        }`}
                      >
                        Lepas Kunci
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold py-4 rounded-xl text-xs uppercase tracking-wider transition-all duration-300 shadow-lg shadow-amber-500/10 cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <span>Cari Mobil Tersedia</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>

      {/* 2. FLEET SHOWCASE */}
      <section id="rental-car-selector" className="py-20 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center space-y-3 mb-16">
            <span className="text-amber-600 font-bold uppercase tracking-widest font-mono text-xs">Pilihan Unit Premium</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
              {showFares ? 'Mobil Tersedia Untuk Anda' : 'Daftar Armada Rental Mobil'}
            </h2>
            <div className="h-1 w-12 bg-amber-500 mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {VEHICLES.map((car) => {
              // Add driver surcharge
              const basePriceUSD = car.pricePerDay;
              const basePriceIDR = car.pricePerDayIDR;
              
              const finalUSD = basePriceUSD + (withDriver ? 15 : 0);
              const finalIDR = basePriceIDR + (withDriver ? 200000 : 0);

              return (
                <div
                  key={car.id}
                  className="bg-neutral-50 border border-neutral-200 rounded-3xl overflow-hidden hover:border-amber-500/30 hover:shadow-xl transition-all duration-300 flex flex-col sm:flex-row group"
                >
                  {/* Vehicle Image */}
                  <div className="w-full sm:w-1/2 h-56 sm:h-auto relative overflow-hidden bg-neutral-100 shrink-0">
                    <img
                      src={car.image}
                      alt={car.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/40 to-transparent sm:hidden" />
                    <span className="absolute top-4 left-4 bg-neutral-900/90 border border-white/10 text-amber-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                      {car.category}
                    </span>
                  </div>

                  {/* Vehicle Details */}
                  <div className="p-6 sm:p-8 flex flex-col justify-between grow">
                    <div>
                      <h3 className="text-xl font-extrabold text-neutral-900">{car.name}</h3>
                      <p className="text-xs text-neutral-500 leading-relaxed mt-2 line-clamp-3">
                        {car.description}
                      </p>

                      {/* Specs Icons */}
                      <div className="grid grid-cols-3 gap-3 my-5 border-t border-b border-neutral-200/60 py-3.5">
                        <div className="flex items-center space-x-1.5 text-neutral-600">
                          <Users className="h-4 w-4 text-amber-500 shrink-0" />
                          <span className="text-xs font-semibold">{car.passengers} Pax</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-neutral-600">
                          <Briefcase className="h-4 w-4 text-amber-500 shrink-0" />
                          <span className="text-xs font-semibold">{car.luggage} Bags</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-neutral-600">
                          <Settings className="h-4 w-4 text-amber-500 shrink-0" />
                          <span className="text-xs font-semibold">A/C Auto</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-end justify-between pt-2">
                      <div>
                        <span className="text-[10px] text-neutral-400 uppercase font-mono block">Mulai Dari</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-amber-600">
                            {formatPrice(finalUSD, finalIDR)}
                          </span>
                          <span className="text-xs text-neutral-500">/ hari</span>
                        </div>
                        {withDriver && <span className="text-[9px] text-emerald-600 font-bold block mt-0.5">✔ Termasuk Supir</span>}
                        {!withDriver && <span className="text-[9px] text-blue-600 font-bold block mt-0.5">✔ Lepas Kunci</span>}
                      </div>

                      <button
                        onClick={() => handleSelectCar(car)}
                        className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-5 py-3 rounded-2xl text-xs flex items-center gap-1 shadow-md shadow-amber-500/10 cursor-pointer active:scale-95 transition-all"
                      >
                        <span>Pesan Sewa</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 3. POLICY & BENFITS */}
      <section className="bg-neutral-50 py-16 border-t border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200/60 shadow-sm space-y-3">
              <div className="p-3 bg-amber-500/10 text-amber-600 rounded-xl w-fit">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h4 className="font-extrabold text-sm text-neutral-900 uppercase tracking-wider">Garansi Keamanan</h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Asuransi perjalanan dan perlindungan penuh kendaraan selama masa rental, memberikan Anda ketenangan pikiran yang mutlak.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200/60 shadow-sm space-y-3">
              <div className="p-3 bg-amber-500/10 text-amber-600 rounded-xl w-fit">
                <Calendar className="h-5 w-5" />
              </div>
              <h4 className="font-extrabold text-sm text-neutral-900 uppercase tracking-wider">Pembatalan Fleksibel</h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Gratis pembatalan atau perubahan jadwal sewa hingga 24 jam sebelum waktu pengambilan. Tidak ada denda atau biaya tambahan.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200/60 shadow-sm space-y-3">
              <div className="p-3 bg-amber-500/10 text-amber-600 rounded-xl w-fit">
                <Info className="h-5 w-5" />
              </div>
              <h4 className="font-extrabold text-sm text-neutral-900 uppercase tracking-wider">Layanan 24/7</h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Dukungan bantuan darurat jalan raya dan help-desk pelanggan premium kami yang selalu aktif di WhatsApp kapan saja.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RESERVATION CHECKOUT MODAL TRIGGER */}
      {selectedBooking && (
        <CheckoutModal
          isOpen={true}
          onClose={() => setSelectedBooking(null)}
          serviceType="rental"
          serviceName={selectedBooking.serviceName}
          basePriceUSD={selectedBooking.basePriceUSD}
          basePriceIDR={selectedBooking.basePriceIDR}
          initialDetails={selectedBooking.details}
        />
      )}

    </div>
  );
}
