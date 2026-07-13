export interface Tour {
  id: string;
  name: string;
  description: string;
  duration: string;
  startingPrice: number; // in USD or IDR (we can support a toggle or show both, let's display elegant USD/IDR conversion!)
  startingPriceIDR: number;
  rating: number;
  reviewCount: number;
  image: string;
  highlights: string[];
  itinerary: string[];
  category: 'Adventure' | 'Nature' | 'Culture' | 'City';
  includes?: string[];
  excludes?: string[];
  gallery?: string[];
  whatToBring?: string[];
}

export interface Vehicle {
  id: string;
  name: string;
  category: 'Standard' | 'Premium' | 'Family' | 'Van';
  passengers: number;
  luggage: number;
  hasAC: boolean;
  pricePerDay: number; // base pricing
  pricePerDayIDR: number;
  image: string;
  description: string;
  features: string[];
}

export interface Review {
  id: string;
  name: string;
  country: string;
  rating: number;
  text: string;
  date: string;
  avatar: string;
}

export interface Booking {
  id: string;
  type: 'tour' | 'airport' | 'taxi' | 'rental';
  serviceName: string; // e.g., "Mount Bromo Adventure Tour" or "Juanda Airport Transfer"
  details: {
    pickupLocation?: string;
    destination?: string;
    date: string;
    time?: string;
    guests?: number;
    days?: number;
    vehicleId?: string;
    vehicleName?: string;
    returnDate?: string;
    withDriver?: boolean;
    tourId?: string;
  };
  totalPrice: number;
  totalPriceIDR: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  bookingDate: string;
  status: 'Pending' | 'Confirmed' | 'Completed';
  paymentStatus?: 'Unpaid' | 'Paid' | 'Pending';
  midtransToken?: string;
}

export type ActivePage = 'home' | 'tours' | 'airport' | 'taxi' | 'partnerships' | 'contact' | 'bookings' | 'car-rental' | 'about' | 'midtrans-pay' | 'admin';
