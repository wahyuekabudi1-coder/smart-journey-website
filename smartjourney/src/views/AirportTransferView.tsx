import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { AIRPORTS, CITIES, VEHICLES } from '../data';
import { Plane, MapPin, Calendar, Clock, Users, ArrowRight, ShieldCheck, CheckCircle, Sparkles, AlertCircle, Heart, Briefcase } from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';
import { motion, AnimatePresence } from 'motion/react';

export default function AirportTransferView() {
  const { formatPrice } = useApp();

  // Search widget parameters
  const [selectedAirport, setSelectedAirport] = useState('SUB');
  const [destination, setDestination] = useState('Surabaya');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [passengers, setPassengers] = useState(2);
  const [flightNumber, setFlightNumber] = useState('');

  // Transfer options
  const [meetAndGreet, setMeetAndGreet] = useState(true);
  const [childSeat, setChildSeat] = useState(false);
  const [showVehicles, setShowVehicles] = useState(false);

  // Booking details
  const [checkoutBooking, setCheckoutBooking] = useState<any>(null);

  // Simple pricing algorithm based on airport and destination
  const getBaseRate = () => {
    let baseUSD = 25;
    let baseIDR = 380000;

    // Adjust rate depending on airport and city
    if (selectedAirport === 'DPS') {
      baseUSD = 30; baseIDR = 450000;
    } else if (selectedAirport === 'YIA') {
      baseUSD = 40; baseIDR = 600000;
    } else if (selectedAirport === 'CGK') {
      baseUSD = 35; baseIDR = 530000;
    }

    // Add multiplier depending on destination distance
    if (['Malang', 'Batu', 'Banyuwangi', 'Probolinggo (Bromo)'].includes(destination)) {
      baseUSD += 35;
      baseIDR += 530000;
    }

    if (destination === 'Banyuwangi') {
      baseUSD += 40;
      baseIDR += 600000;
    }

    if (childSeat) {
      baseUSD += 5;
      baseIDR += 75000;
    }

    return { usd: baseUSD, idr: baseIDR };
  };

  const currentRate = getBaseRate();

  const handleSearchTransfers = (e: React.FormEvent) => {
    e.preventDefault();
    setShowVehicles(true);

    // Smooth scroll down to vehicles
    setTimeout(() => {
      const el = document.getElementById('vehicle-fleet-transfer');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const handleSelectVehicle = (vehicle: any) => {
    const airportObj = AIRPORTS.find(a => a.code === selectedAirport);
    
    setCheckoutBooking({
      serviceName: `Private Transfer: ${airportObj?.code} Airport ➔ ${destination}`,
      basePriceUSD: currentRate.usd,
      basePriceIDR: currentRate.idr,
      details: {
        pickupLocation: `${airportObj?.name} (${airportObj?.code})`,
        destination: `${destination} City Area`,
        date: pickupDate || '2026-07-10',
        time: pickupTime || '14:30',
        guests: Number(passengers),
        flightNumber: flightNumber || 'N/A',
        meetAndGreet,
        childSeat,
      }
    });
  };

  return (
    <div id="airport-transfer-view" className="bg-white text-neutral-800 min-h-screen pt-28 md:pt-32 lg:pt-36 pb-16 md:pb-24">
      
      {/* 1. HERO & SEARCH SECTION */}
      <section className="relative py-16 sm:py-24 bg-gradient-to-b from-neutral-55 to-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-600 uppercase tracking-wider font-mono">
                <Plane className="h-4 w-4 animate-bounce" />
                <span>VIP Airport Pickups &amp; Drops</span>
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black leading-tight tracking-tight text-neutral-900">
                Premium Airport <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700">
                  Transfer Service
                </span>
              </h1>
              <p className="text-neutral-600 text-sm leading-relaxed max-w-md">
                Skip the terminal queue. Our private drivers meet you directly at Arrivals with a custom name-board, track your flight for delay updates, and transport you safely in clean executive class vehicles.
              </p>
              
              <div className="space-y-3.5 text-xs text-neutral-600 font-mono">
                <div className="flex items-center space-x-2.5">
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                  <span>Free Flight Tracking &amp; Waiting (60 mins)</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                  <span>Complimentary Cold Water &amp; Towels</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                  <span>Secure Electronic Sign Board Meeting</span>
                </div>
              </div>
            </div>

            {/* Right Booking Widget Column */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-neutral-200/80 p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Plane className="h-32 w-32" />
                </div>
                
                <h3 className="text-lg font-bold text-neutral-900 mb-6 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <span>Book Private Airport Ride</span>
                </h3>

                <form onSubmit={handleSearchTransfers} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Airport Source */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest pl-1">Departure Airport</label>
                      <select
                        value={selectedAirport}
                        onChange={(e) => setSelectedAirport(e.target.value)}
                        className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                      >
                        {AIRPORTS.map((a) => (
                          <option key={a.code} value={a.code} className="bg-white text-neutral-850">
                            {a.code} – {a.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Destination City */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest pl-1">Destination Area</label>
                      <select
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c} className="bg-white text-neutral-850">
                            {c} City Center
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Pickup Date */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest pl-1">Pickup Date</label>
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
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest pl-1">Landing Time (Local)</label>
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

                    {/* Flight Number */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest pl-1">Flight Number (For delay tracking)</label>
                      <input
                        type="text"
                        placeholder="e.g. SQ-930 or GA-290"
                        value={flightNumber}
                        onChange={(e) => setFlightNumber(e.target.value)}
                        className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-3 text-base sm:text-sm w-full focus:outline-none focus:border-amber-500 placeholder-neutral-400 focus:bg-white transition-all"
                      />
                    </div>

                    {/* Passengers */}
                    <div className="text-left space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest pl-1">Passengers Count</label>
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

                  {/* Optional upgrades */}
                  <div className="pt-2 flex flex-col sm:flex-row gap-4">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-xs text-neutral-600">
                      <input
                        type="checkbox"
                        checked={meetAndGreet}
                        onChange={(e) => setMeetAndGreet(e.target.checked)}
                        className="rounded border-neutral-300 bg-neutral-50 text-amber-500 focus:ring-amber-500 h-4 w-4"
                      />
                      <span>In-Terminal Meet &amp; Greet with Sign Board</span>
                    </label>
                    <label className="flex items-center space-x-2.5 cursor-pointer text-xs text-neutral-600">
                      <input
                        type="checkbox"
                        checked={childSeat}
                        onChange={(e) => setChildSeat(e.target.checked)}
                        className="rounded border-neutral-300 bg-neutral-50 text-amber-500 focus:ring-amber-500 h-4 w-4"
                      />
                      <span>Add Child Toddler Seat (+$5)</span>
                    </label>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold py-3.5 rounded-2xl text-sm w-full transition-all shadow-lg shadow-amber-500/15 flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <span>Show Matching Vehicles</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                </form>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. MATCHING VEHICLES CONTAINER */}
      <AnimatePresence>
        {showVehicles && (
          <motion.section
            id="vehicle-fleet-transfer"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 scroll-mt-24"
          >
            <div className="text-center space-y-2">
              <span className="text-amber-600 font-bold uppercase tracking-widest font-mono text-xs">Available Rides</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">Select Your Airport Fleet</h2>
              <p className="text-neutral-600 text-xs sm:text-sm max-w-xl mx-auto">
                All vehicles are private, air-conditioned, fully fueled, and accompanied by a professional driver.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VEHICLES.map((car) => {
                // Calculate upgrade multiplier for specific vehicle class on top of base rate
                const getMult = () => {
                  if (car.id === 'avanza') return 0.9;
                  if (car.id === 'innova') return 1.0;
                  if (car.id === 'hiace-commuter') return 1.5;
                  if (car.id === 'hiace-premio') return 1.8;
                  return 1.0;
                };

                const classUSD = Math.round(currentRate.usd * getMult());
                const classIDR = Math.round(currentRate.idr * getMult());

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
                        {car.category} Class
                      </span>
                    </div>

                    <div className="p-6 flex-grow flex flex-col justify-between space-y-6">
                      <div className="space-y-2">
                        <h4 className="font-extrabold text-lg text-neutral-900 group-hover:text-amber-600 transition-colors">
                          {car.name}
                        </h4>
                        <p className="text-xs text-neutral-600 line-clamp-2">
                          {car.description}
                        </p>

                        <div className="flex items-center space-x-3 text-xs text-neutral-600 pt-2 font-mono">
                          <span className="flex items-center space-x-1">
                            <Users className="h-3.5 w-3.5 text-amber-600" />
                            <span>{car.passengers} Seats</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Briefcase className="h-3.5 w-3.5 text-amber-600" />
                            <span>{car.luggage} Bags</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-neutral-400 uppercase block font-mono">ALL-INCLUSIVE</span>
                          <span className="text-xl font-black text-amber-600">
                            {formatPrice(classUSD, classIDR)}
                          </span>
                        </div>
                        <button
                          onClick={() => handleSelectVehicle(car)}
                          className="bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                        >
                          Book Transfer
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 flex items-start gap-3 max-w-2xl mx-auto">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-neutral-600 space-y-1">
                <p className="font-bold text-neutral-900">Flight Delays Policy</p>
                <p className="leading-relaxed">
                  We monitor your arrival flight code in real-time. If your plane is early or delayed, our driver automatically reschedules their arrival to match your actual landing time. No extra wait charges are added!
                </p>
              </div>
            </div>

          </motion.section>
        )}
      </AnimatePresence>

      {/* SECURE RESERVATION PORTAL */}
      {checkoutBooking && (
        <CheckoutModal
          isOpen={!!checkoutBooking}
          onClose={() => setCheckoutBooking(null)}
          serviceType="airport"
          serviceName={checkoutBooking.serviceName}
          basePriceUSD={checkoutBooking.basePriceUSD}
          basePriceIDR={checkoutBooking.basePriceIDR}
          initialDetails={checkoutBooking.details}
        />
      )}

    </div>
  );
}
