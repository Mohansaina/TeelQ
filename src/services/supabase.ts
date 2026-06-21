import { createClient } from '@supabase/supabase-js';
import { generateDemoBookings, BookingRecord } from './demoData';
import { calculateRecommendation, PricingRecommendation } from './pricingEngine';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Initialize real Supabase client only if credentials exist
export const supabaseClient = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Mock database tables in memory
let cachedBookings: BookingRecord[] = [];
let cachedRecommendations: (BookingRecord & { recommendation: PricingRecommendation })[] = [];

// Initialize demo database
export function getDb() {
  if (cachedBookings.length === 0) {
    if (typeof window !== 'undefined') {
      const localData = localStorage.getItem('teeiq_bookings_db');
      if (localData) {
        try {
          cachedBookings = JSON.parse(localData);
        } catch (e) {
          console.error("Failed to parse bookings from localStorage, generating new...", e);
          cachedBookings = generateDemoBookings();
          localStorage.setItem('teeiq_bookings_db', JSON.stringify(cachedBookings));
        }
      } else {
        cachedBookings = generateDemoBookings();
        try {
          localStorage.setItem('teeiq_bookings_db', JSON.stringify(cachedBookings));
        } catch {
          console.warn("Storage quota exceeded or storage not available. Falling back to memory cache.");
        }
      }
    } else {
      cachedBookings = generateDemoBookings();
    }
    
    // Generate pricing recommendations for the upcoming bookings
    cachedRecommendations = cachedBookings.map(b => ({
      ...b,
      recommendation: calculateRecommendation(b)
    }));
  }
  
  return {
    bookings: cachedBookings,
    recommendations: cachedRecommendations,
    courses: [
      { id: 'c-1', name: 'Pine Valley Country Club', location: 'Clementon, NJ', holes: 18, base_rate: 65 },
      { id: 'c-2', name: 'Cypress Point Club', location: 'Pebble Beach, CA', holes: 18, base_rate: 90 },
      { id: 'c-3', name: 'Augusta National GC', location: 'Augusta, GA', holes: 18, base_rate: 120 }
    ],
    currentUser: {
      id: 'u-1',
      name: 'Sarah Jenkins',
      email: 'sjenkins@pinevalley.com',
      role: 'General Manager',
      courseId: 'c-1'
    }
  };
}

// Reset Database helper
export function resetDb() {
  cachedBookings = generateDemoBookings();
  cachedRecommendations = cachedBookings.map(b => ({
    ...b,
    recommendation: calculateRecommendation(b)
  }));
  if (typeof window !== 'undefined') {
    localStorage.setItem('teeiq_bookings_db', JSON.stringify(cachedBookings));
  }
}

// Override or upload new bookings
export function uploadBookingsDb(newBookings: Omit<BookingRecord, 'id' | 'occupancy_rate' | 'revenue'>[]) {
  const formatted: BookingRecord[] = newBookings.map((b, index) => {
    const occupancy_rate = Number((b.bookings / 40).toFixed(2));
    return {
      id: `up-${index + 1}`,
      ...b,
      occupancy_rate,
      revenue: b.bookings * b.price
    };
  });
  
  cachedBookings = formatted;
  cachedRecommendations = formatted.map(b => ({
    ...b,
    recommendation: calculateRecommendation(b)
  }));
  
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('teeiq_bookings_db', JSON.stringify(formatted));
    } catch {
      console.warn("Storage quota exceeded. Using memory storage only.");
    }
  }
  
  return getDb();
}
