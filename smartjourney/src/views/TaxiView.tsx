import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { CITIES, VEHICLES } from '../data';
import { Route, MapPin, Calendar, Clock, Users, ArrowRight, ShieldCheck, CheckCircle2, DollarSign, Map, Info, Briefcase } from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';
import { motion, AnimatePresence } from 'motion/react';

export default function TaxiView() {
  const { formatPrice } = useApp();

  // Search parameters
  const [pickupCity, setPickupCity] = useState('Surabaya');
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffCity, setDropoffCity] = useState('Malang');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [passengers, setPassengers] = useState(2);

  const [showFares, setShowFares] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  // Core flat fare calculation logic
  const getFlatFare = () => {
    let baseUSD = 20;
    let baseIDR = 300000;

    // Adjust rate for intercity vs intracity
    if (pickupCity !== dropoffCity) {
      baseUSD = 50;
      baseIDR = 750000;

      // Extra long distance multiplier
      if (pickupCity === 'Banyuwangi' || dropoffCity === 'Banyuwangi') {
        baseUSD += 30;
        baseIDR += 450000;
      }
    }

    return { usd: baseUSD, idr: baseIDR };
  };

  const currentFare = getFlatFare();

  const handleCalculateFare = (e: React.FormEvent) => {
    e.preventDefault();
    setShowFares(true);

    // Scroll to fares
    setTimeout(() => {
      const el = document.getElementById('taxi-fare-selector');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const handleSelectTaxiClass = (car: any) => {
    // Pricing adjusts to vehicle multiplier
    const getMult = () => {
      if (car.id === 'avanza') return 0.9;
      if (car.id === 'innova') return 1.0;
      if (car.id === 'hiace-commuter') return 1.5;
      if (car.id === 'hiace-premio') return 1.8;
      return 1.0;
    };

    setSelectedBooking({
      serviceName: `Private Point-to-Point Taxi: ${pickupCity} ➔ ${dropoffCity}`,
      basePriceUSD: currentFare.usd,
      basePriceIDR: currentFare.idr,
      details: {
        pickupLocation: `${pickupAddress || 'Center Area'}, ${pickupCity}`,
        destination: `${dropoffAddress || 'Center Area'}, ${dropoffCity}`,
        date: pickupDate || '2026-07-10',
        time: pickupTime || '12:00',
        guests: Number(passengers),
      }
    });
  };

  return (
    <div id="taxi-view" className="bg-white text-neutral-800 min-h-screen pt-28 md:pt-32 lg:pt-36 pb-16 md:pb-24">
      
      {/* Hero Header */}
      <section className="relative py-16 sm:py-24 bg-gradient-to-b from-neutral-55 to-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left pitch description */}
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-600 uppercase tracking-wider font-mono">
                <Route className="h-4 w-4" />
                <span>Executive Point-to-Point transfers</span>
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black leading-tight tracking-tight text-neutral-900">
                Metered &amp; Flat <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700">
                  Private Taxi Service
                </span>
              </h1>
              <p className="text-neutral-600 text-sm leading-relaxed max-w-md">
                Experience hassle-free point-to-point private travel in Indonesia. Whether transferring locally or embarking on intercity journeys, enjoy our transparent flat-rate fares completely immune to surge fees or standard taxi meters.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2 text-xs text-neutral-600 font-mono">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Fixed Fares</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Door-to-Door</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>No Surge Fees</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Clean Cabin</span>
                </div>
              </div>
            </div>

            {/* Right Booking Engine */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-neutral-200/85 p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Map className="h-32 w-32" />
                </div>

                <h3 className="text-lg font-bold text-neutral-900 mb-6 flex items-center gap-2">
                  <Route className="h-5 w-5 text-amber-500" />
                  <span>Point-to-Point Flat Fare Finder</span>
                </h3>

                <form onSubmit={handleCalculateFare} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Pickup City */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-550 uppercase tracking-widest pl-1">Pickup City</label>
                      <select
                        value={pickupCity}
                        onChange={(e) => setPickupCity(e.target.value)}
                        className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                      >
                        {CITIES.map((city) => (
                          <option key={city} value={city} className="bg-white text-neutral-850">
                            {city} Area
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Destination City */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-550 uppercase tracking-widest pl-1">Drop-off City</label>
                      <select
                        value={dropoffCity}
                        onChange={(e) => setDropoffCity(e.target.value)}
                        className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                      >
                        {CITIES.map((city) => (
                          <option key={city} value={city} className="bg-white text-neutral-850">
                            {city} Area
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Pickup Address details */}
                    <div className="text-left space-y-1 sm:col-span-2">
                      <label className="text-[10px] font-bold text-neutral-550 uppercase tracking-widest pl-1">Exact Pickup Address (Hotel, Station, Residence)</label>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-neutral-500" />
                        <input
                          type="text"
                          required
                          placeholder="Enter street, hotel name, or landmark details..."
                          value={pickupAddress}
                          onChange={(e) => setPickupAddress(e.target.value)}
                          className="bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-3 text-base sm:text-sm text-neutral-800 w-full focus:outline-none focus:border-amber-500 focus:bg-white transition-all placeholder-neutral-400"
                        />
                      </div>
                    </div>

                    {/* Drop-off Address details */}
                    <div className="text-left space-y-1 sm:col-span-2">
                      <label className="text-[10px] font-bold text-neutral-550 uppercase tracking-widest pl-1">Exact Destination Address</label>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-neutral-500" />
                        <input
                          type="text"
                          required
                          placeholder="Enter destination street, hotel name, or landmark..."
                          value={dropoffAddress}
                          onChange={(e) => setDropoffAddress(e.target.value)}
                          className="bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-3 text-base sm:text-sm text-neutral-800 w-full focus:outline-none focus:border-amber-500 focus:bg-white transition-all placeholder-neutral-400"
                        />
                      </div>
                    </div>

                    {/* Pickup Date */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-550 uppercase tracking-widest pl-1">Travel Date</label>
                      <div className="relative">
                        <Calendar className="absolute right-3.5 top-3.5 h-4 w-4 text-neutral-500 pointer-events-none" />
                        <input
                          type="date"
                          required
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 pr-10 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    {/* Pickup Time */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-550 uppercase tracking-widest pl-1">Departure Time</label>
                      <div className="relative">
                        <Clock className="absolute right-3.5 top-3.5 h-4 w-4 text-neutral-500 pointer-events-none" />
                        <input
                          type="time"
                          required
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 pr-10 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    {/* Passengers */}
                    <div className="text-left space-y-1 sm:col-span-2">
                      <label className="text-[10px] font-bold text-neutral-550 uppercase tracking-widest pl-1">Passenger Capacity</label>
                      <div className="relative">
                        <Users className="absolute right-3.5 top-3.5 h-4 w-4 text-neutral-500 pointer-events-none" />
                        <input
                          type="number"
                          min="1"
                          max="15"
                          required
                          value={passengers}
                          onChange={(e) => setPassengers(Number(e.target.value))}
                          className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 pr-10 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold py-3.5 rounded-2xl text-sm w-full transition-all shadow-lg shadow-amber-500/15 flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <span>Calculate Instant Flat Fare</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                </form>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. MATCHING VEHICLES & RATES SECTION */}
      <AnimatePresence>
        {showFares && (
          <motion.section
            id="taxi-fare-selector"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 scroll-mt-24"
          >
            <div className="text-center space-y-2">
              <span className="text-amber-600 font-bold uppercase tracking-widest font-mono text-xs">Surge-Free Rates</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">Your Private Taxi Fare Quotes</h2>
              <p className="text-neutral-600 text-xs sm:text-sm max-w-xl mx-auto">
                No meters, no surprise toll charges, no waiting time penalties. The price you select below is the final price you pay.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VEHICLES.map((car) => {
                const getMult = () => {
                  if (car.id === 'avanza') return 0.9;
                  if (car.id === 'innova') return 1.0;
                  if (car.id === 'hiace-commuter') return 1.5;
                  if (car.id === 'hiace-premio') return 1.8;
                  return 1.0;
                };

                const classUSD = Math.round(currentFare.usd * getMult());
                const classIDR = Math.round(currentFare.idr * getMult());

                return (
                  <div
                    key={car.id}
                    className="bg-white border border-neutral-200 rounded-3xl overflow-hidden flex flex-col justify-between hover:border-neutral-300 shadow-md hover:shadow-lg group transition-all w-full"
                  >
                    <div className="h-44 relative">
                      <img
                        src={car.image}
                        alt={car.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/60 to-transparent" />
                      <span className="absolute bottom-4 left-4 bg-white/20 backdrop-blur-md text-[10px] text-white font-mono font-bold px-2.5 py-1 rounded-full uppercase">
                        {car.category} Taxi Class
                      </span>
                    </div>

                    <div className="p-6 flex-grow flex flex-col justify-between space-y-6">
                      <div className="space-y-2">
                        <h4 className="font-extrabold text-lg text-neutral-900 group-hover:text-amber-600 transition-colors">
                          {car.name}
                        </h4>
                        <div className="flex items-center space-x-3 text-xs text-neutral-600 pt-1 font-mono">
                          <span className="flex items-center space-x-1">
                            <Users className="h-3.5 w-3.5 text-amber-600" />
                            <span>Max {car.passengers} pax</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Briefcase className="h-3.5 w-3.5 text-amber-600" />
                            <span>{car.luggage} luggage</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-neutral-400 uppercase block font-mono">GUARANTEED FARE</span>
                          <span className="text-xl font-black text-amber-600">
                            {formatPrice(classUSD, classIDR)}
                          </span>
                        </div>
                        <button
                          onClick={() => handleSelectTaxiClass(car)}
                          className="bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                        >
                          Book Flat Taxi
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3 max-w-2xl mx-auto">
              <Info className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-neutral-600 space-y-1">
                <p className="font-bold text-neutral-900">What is included in the Point-to-Point Taxi fare?</p>
                <p className="leading-relaxed">
                  Your flat quote includes: private air-conditioned vehicle usage, expert driver salary, fuel, tolls, and mandatory highway transit taxes. There are absolutely zero surge costs even if you encounter massive traffic jams along the route.
                </p>
              </div>
            </div>

          </motion.section>
        )}
      </AnimatePresence>

      {/* SECURE RESERVATION PORTAL */}
      {selectedBooking && (
        <CheckoutModal
          isOpen={!!selectedBooking}
          onClose={() => setSelectedBooking(null)}
          serviceType="taxi"
          serviceName={selectedBooking.serviceName}
          basePriceUSD={selectedBooking.basePriceUSD}
          basePriceIDR={selectedBooking.basePriceIDR}
          initialDetails={selectedBooking.details}
        />
      )}

    </div>
  );
}
