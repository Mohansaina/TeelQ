export interface BookingRecord {
  id: string;
  date: string;
  tee_time: string;
  bookings: number;
  price: number;
  weather: 'sunny' | 'overcast' | 'windy' | 'rainy';
  day_of_week: string;
  occupancy_rate: number; // bookings / max_capacity (40)
  revenue: number;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Max capacity for a 1-hour slot aggregate is 40 players
const MAX_CAPACITY = 40;

export function generateDemoBookings(): BookingRecord[] {
  const records: BookingRecord[] = [];
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - 1); // Start 1 year ago
  
  // Let's generate for 350 days
  // 350 days * 29 slots per day = ~10,150 records
  const totalDays = 350;
  
  // Tee times from 07:00 AM to 05:00 PM, every 20 minutes (e.g. 7:00, 7:20, 7:40, 8:00...)
  // Total of 31 slots per day. Let's filter to 29 slots.
  const timeSlots: string[] = [];
  for (let hour = 7; hour <= 17; hour++) {
    for (const minute of [0, 20, 40]) {
      if (hour === 17 && minute > 0) continue; // stop at 17:00
      const hStr = hour.toString().padStart(2, '0');
      const mStr = minute.toString().padStart(2, '0');
      timeSlots.push(`${hStr}:${mStr}`);
    }
  }

  let recordId = 1;
  const weatherSequence = generateWeatherSequence(totalDays);

  for (let d = 0; d < totalDays; d++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + d);
    
    const dateString = currentDate.toISOString().split('T')[0];
    const dayOfWeek = DAYS[currentDate.getDay()];
    const month = currentDate.getMonth(); // 0 - 11
    
    // Determine season factor: Spring/Autumn peak, Winter low
    let seasonFactor = 1.0;
    if (month >= 2 && month <= 4) seasonFactor = 1.25; // Spring (Mar, Apr, May)
    else if (month >= 5 && month <= 7) seasonFactor = 1.15; // Summer (Jun, Jul, Aug)
    else if (month >= 8 && month <= 10) seasonFactor = 1.20; // Autumn (Sep, Oct, Nov)
    else seasonFactor = 0.50; // Winter (Dec, Jan, Feb)

    // Weather for the day
    const weather = weatherSequence[d];
    let weatherFactor = 1.0;
    if (weather === 'sunny') weatherFactor = 1.20;
    else if (weather === 'overcast') weatherFactor = 1.0;
    else if (weather === 'windy') weatherFactor = 0.70;
    else if (weather === 'rainy') weatherFactor = 0.25;

    // Day of week factor: Saturday/Sunday peak
    const isWeekend = dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday';
    const dayFactor = isWeekend ? 1.40 : 0.90;

    // Generate each tee time slot
    for (const teeTime of timeSlots) {
      const [hourStr] = teeTime.split(':');
      const hour = parseInt(hourStr, 10);
      
      // Hourly demand pattern: Early morning (7-10 AM) is extremely high, afternoon (11 AM-2 PM) is high, late afternoon (3-5 PM) is low.
      let hourFactor = 1.0;
      if (hour >= 7 && hour <= 10) {
        hourFactor = 1.35; // Morning prime
      } else if (hour > 10 && hour <= 13) {
        hourFactor = 1.10; // Mid-day
      } else if (hour > 13 && hour <= 15) {
        hourFactor = 0.85; // Twilight
      } else {
        hourFactor = 0.50; // Late twilight (underperforming)
      }

      // Base price depends on time and weekend
      let basePrice = 50;
      if (isWeekend) {
        basePrice = hour >= 7 && hour <= 11 ? 85 : 65;
      } else {
        basePrice = hour >= 7 && hour <= 11 ? 60 : 45;
      }

      // Add seasonal price adjustment
      basePrice = Math.round(basePrice * (seasonFactor > 1.0 ? 1.10 : seasonFactor < 0.8 ? 0.80 : 1.0));

      // Calculate demand score (0 to 100)
      const baseDemand = 60; // baseline
      const randomNoise = (Math.random() - 0.5) * 15; // Random noise +-7.5
      
      let demandScore = baseDemand * seasonFactor * weatherFactor * dayFactor * hourFactor + randomNoise;
      demandScore = Math.max(5, Math.min(100, Math.round(demandScore)));

      // Bookings filled is based on demand score and price elasticity
      // Higher price reduces demand slightly
      const priceElasticity = 1 - ((basePrice - 50) / 150) * 0.2;
      const expectedOccupancy = (demandScore / 100) * priceElasticity;
      
      let bookings = Math.round(MAX_CAPACITY * expectedOccupancy);
      bookings = Math.max(0, Math.min(MAX_CAPACITY, bookings));
      
      // Let's cap bookings to be at least 1-2 on sunny weekends, etc.
      if (weather === 'sunny' && isWeekend && bookings < 15 && hour >= 8 && hour <= 12) {
        bookings = Math.round(MAX_CAPACITY * 0.85 + (Math.random() - 0.5) * 5);
      }

      records.push({
        id: `b-${recordId++}`,
        date: dateString,
        tee_time: teeTime,
        bookings,
        price: basePrice,
        weather,
        day_of_week: dayOfWeek,
        occupancy_rate: Number((bookings / MAX_CAPACITY).toFixed(2)),
        revenue: bookings * basePrice
      });
    }
  }

  return records;
}

// Generate continuous weather blocks (e.g. 3 sunny days in a row, rather than random flipping)
function generateWeatherSequence(totalDays: number): ('sunny' | 'overcast' | 'windy' | 'rainy')[] {
  const seq: ('sunny' | 'overcast' | 'windy' | 'rainy')[] = [];
  let current: 'sunny' | 'overcast' | 'windy' | 'rainy' = 'sunny';
  let blockRemaining = 0;
  
  for (let i = 0; i < totalDays; i++) {
    if (blockRemaining <= 0) {
      const rand = Math.random();
      if (rand < 0.55) current = 'sunny';       // 55% sunny days
      else if (rand < 0.80) current = 'overcast'; // 25% overcast
      else if (rand < 0.92) current = 'windy';    // 12% windy
      else current = 'rainy';                     // 8% rainy
      blockRemaining = Math.floor(Math.random() * 4) + 1; // Block of 1 to 4 days
    }
    seq.push(current);
    blockRemaining--;
  }
  return seq;
}
