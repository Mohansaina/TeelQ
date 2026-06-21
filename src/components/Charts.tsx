"use client";

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import { BookingRecord } from '../services/demoData';
import { calculateRecommendation } from '../services/pricingEngine';

interface ChartsProps {
  data: BookingRecord[];
}

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(val);
};

// 1. Revenue Forecast Chart
export function RevenueForecastChart({ data }: ChartsProps) {
  // Group by date (taking last 15 days)
  const grouped: { [date: string]: { date: string; actual: number; projected: number } } = {};
  
  // To keep it clean, get the last 15 dates
  const dates = Array.from(new Set(data.map(d => d.date))).sort().slice(-15);
  
  dates.forEach(date => {
    grouped[date] = { date: date.slice(5), actual: 0, projected: 0 };
  });

  data.forEach(b => {
    if (grouped[b.date]) {
      const rec = calculateRecommendation(b);
      // scale factor to look like course revenue
      const scale = 2.5; 
      grouped[b.date].actual += b.bookings * b.price * scale;
      
      let projBookings = b.bookings;
      if (rec.action === 'Decrease Price') {
        projBookings = Math.min(40, Math.round(b.bookings * 1.35));
      } else if (rec.action === 'Increase Price') {
        projBookings = Math.max(0, Math.round(b.bookings * 0.95));
      }
      grouped[b.date].projected += projBookings * rec.recommendedPrice * scale;
    }
  });

  const chartData = Object.values(grouped);

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f3428" vertical={false} />
          <XAxis dataKey="date" stroke="#8aa598" fontSize={11} tickLine={false} />
          <YAxis 
            stroke="#8aa598" 
            fontSize={11} 
            tickLine={false} 
            tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111b15', border: '1px solid #1f3428', borderRadius: '12px' }}
            labelClassName="text-muted-foreground text-xs font-semibold"
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any) => [formatCurrency(Number(value || 0)), '']}
          />
          <Legend 
            verticalAlign="top" 
            height={36} 
            iconType="circle"
            wrapperStyle={{ fontSize: '12px', color: '#ecf3f0' }}
          />
          <Line 
            name="Baseline Revenue" 
            type="monotone" 
            dataKey="actual" 
            stroke="#10b981" 
            strokeWidth={3} 
            dot={{ r: 3, fill: '#10b981', strokeWidth: 0 }}
            activeDot={{ r: 6 }} 
          />
          <Line 
            name="AI Optimized Projected" 
            type="monotone" 
            dataKey="projected" 
            stroke="#34d399" 
            strokeWidth={3} 
            strokeDasharray="5 5"
            dot={{ r: 3, fill: '#34d399', strokeWidth: 0 }}
            activeDot={{ r: 6 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// 2. Demand Trends Chart (Hourly)
export function DemandTrendsChart({ data }: ChartsProps) {
  // Average demand score by hour
  const hourlyData: { [hour: string]: { hour: string; label: string; count: number; totalDemand: number } } = {};
  
  // Set up hour buckets
  for (let hour = 7; hour <= 17; hour++) {
    const hStr = hour.toString().padStart(2, '0') + ':00';
    const ampm = hour >= 12 ? (hour === 12 ? '12 PM' : `${hour - 12} PM`) : `${hour} AM`;
    hourlyData[hStr] = { hour: hStr, label: ampm, count: 0, totalDemand: 0 };
  }

  data.forEach(b => {
    const hourStr = b.tee_time.split(':')[0] + ':00';
    if (hourlyData[hourStr]) {
      const rec = calculateRecommendation(b);
      hourlyData[hourStr].totalDemand += rec.demandScore;
      hourlyData[hourStr].count++;
    }
  });

  const chartData = Object.values(hourlyData).map(h => ({
    hour: h.label,
    demand: h.count > 0 ? Math.round(h.totalDemand / h.count) : 0
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="demandGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.02}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f3428" vertical={false} />
          <XAxis dataKey="hour" stroke="#8aa598" fontSize={11} tickLine={false} />
          <YAxis stroke="#8aa598" fontSize={11} tickLine={false} domain={[0, 100]} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111b15', border: '1px solid #1f3428', borderRadius: '12px' }}
            labelClassName="text-muted-foreground text-xs font-semibold"
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any) => [`${value} / 100`, 'Demand Score']}
          />
          <Area 
            name="Demand Score" 
            type="monotone" 
            dataKey="demand" 
            stroke="#10b981" 
            strokeWidth={2} 
            fillOpacity={1} 
            fill="url(#demandGlow)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// 3. Occupancy Heatmap Grid Component
export function OccupancyHeatmap({ data }: ChartsProps) {
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const HOURS = ['07:00', '09:00', '11:00', '13:00', '15:00', '17:00'];
  
  // Calculate average occupancy for each cell
  const grid: { [key: string]: { totalOccupancy: number; count: number } } = {};
  
  DAYS.forEach(day => {
    HOURS.forEach(hour => {
      grid[`${day}-${hour}`] = { totalOccupancy: 0, count: 0 };
    });
  });

  data.forEach(b => {
    // Find closest bucket hour
    const bookingHour = parseInt(b.tee_time.split(':')[0], 10);
    let closestHour = '07:00';
    if (bookingHour >= 17) closestHour = '17:00';
    else if (bookingHour >= 15) closestHour = '15:00';
    else if (bookingHour >= 13) closestHour = '13:00';
    else if (bookingHour >= 11) closestHour = '11:00';
    else if (bookingHour >= 9) closestHour = '09:00';
    
    const key = `${b.day_of_week}-${closestHour}`;
    if (grid[key]) {
      grid[key].totalOccupancy += b.occupancy_rate;
      grid[key].count++;
    }
  });

  const getCellColor = (avgOccupancy: number) => {
    if (avgOccupancy < 0.25) return 'bg-emerald-950/20 border border-emerald-900/30 text-emerald-800/80';
    if (avgOccupancy < 0.50) return 'bg-emerald-900/40 border border-emerald-800/50 text-emerald-400';
    if (avgOccupancy < 0.75) return 'bg-emerald-800/70 border border-emerald-700/80 text-emerald-200';
    if (avgOccupancy < 0.90) return 'bg-emerald-600/90 border border-emerald-500/90 text-emerald-50';
    return 'bg-primary border border-emerald-400 text-primary-foreground font-semibold shadow-[0_0_12px_rgba(16,185,129,0.3)] animate-pulse-subtle';
  };

  return (
    <div className="w-full overflow-x-auto p-1">
      <div className="min-w-[450px]">
        {/* Heatmap Header */}
        <div className="grid grid-cols-[80px_1fr] mb-2">
          <div className="text-[11px] font-bold text-muted-foreground uppercase">Day</div>
          <div className="grid grid-cols-6 text-center text-[11px] font-bold text-muted-foreground uppercase">
            {HOURS.map(h => {
              const hr = parseInt(h.split(':')[0], 10);
              const label = hr >= 12 ? (hr === 12 ? '12 PM' : `${hr - 12} PM`) : `${hr} AM`;
              return <div key={h}>{label}</div>;
            })}
          </div>
        </div>

        {/* Heatmap Rows */}
        <div className="space-y-2">
          {DAYS.map(day => (
            <div key={day} className="grid grid-cols-[80px_1fr] items-center">
              <div className="text-xs font-semibold text-muted-foreground">{day.slice(0, 3)}</div>
              <div className="grid grid-cols-6 gap-2">
                {HOURS.map(hour => {
                  const key = `${day}-${hour}`;
                  const cell = grid[key];
                  const avg = cell && cell.count > 0 ? (cell.totalOccupancy / cell.count) : 0;
                  
                  return (
                    <div
                      key={hour}
                      className={`h-11 rounded-lg flex flex-col justify-center items-center text-xs transition-all duration-300 relative group cursor-pointer ${getCellColor(avg)}`}
                    >
                      <span className="text-[11px] font-medium">{Math.round(avg * 100)}%</span>
                      
                      {/* Tooltip on Hover */}
                      <div className="absolute bottom-full mb-2 hidden group-hover:block z-20 bg-background border border-border px-3 py-1.5 rounded-lg text-[10px] text-foreground font-medium shadow-md pointer-events-none whitespace-nowrap">
                        <span className="text-primary font-bold">{day}s at {hour}</span>
                        <br />
                        Avg Occupancy: {Math.round(avg * 100)}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        {/* Legend */}
        <div className="flex justify-end gap-4 mt-4 text-[10px] text-muted-foreground font-semibold uppercase">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-950/20 border border-emerald-900/30" />
            <span>&lt;25% (Low)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-900/40 border border-emerald-800/50" />
            <span>25-50%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-800/70 border border-emerald-700/80" />
            <span>50-75%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-600/90 border border-emerald-500/90" />
            <span>75-90%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-primary border border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
            <span>90%+ (Peak)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. Price Optimization Curve
export function PriceOptimizationCurve({ data }: ChartsProps) {
  // Project revenue yield across different pricing levels
  // We model this using a standard quadratic revenue curve: Revenue = Price * Quantity(Price)
  // Optimal pricing around $75
  const prices = [30, 40, 50, 60, 70, 75, 80, 90, 100, 110, 120, 130, 140, 150];

  const chartData = prices.map(price => {
    // Occupancy drops as price increases (elasticity modeling)
    // Q = max(0, capacity * (1.1 - (price / 160)^1.2))
    const cap = 40;
    const bookingProbability = Math.max(0.1, 1.15 - Math.pow(price / 150, 1.3));
    const projectedBookings = Math.round(cap * bookingProbability);
    const projectedYield = projectedBookings * price * 2.5; // Scaled to dashboard scale
    
    return {
      price: `$${price}`,
      revenue: projectedYield,
      bookings: projectedBookings,
      isOptimal: price === 75
    };
  });

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="revenueGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#34d399" stopOpacity={0.01}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f3428" vertical={false} />
          <XAxis dataKey="price" stroke="#8aa598" fontSize={11} tickLine={false} />
          <YAxis 
            stroke="#8aa598" 
            fontSize={11} 
            tickLine={false} 
            tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111b15', border: '1px solid #1f3428', borderRadius: '12px' }}
            labelClassName="text-muted-foreground text-xs font-semibold"
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any) => [formatCurrency(Number(value || 0)), 'Projected Yield']}
          />
          <Area 
            name="Projected Revenue Yield" 
            type="monotone" 
            dataKey="revenue" 
            stroke="#34d399" 
            strokeWidth={2.5} 
            fillOpacity={1} 
            fill="url(#revenueGlow)" 
          />
          {/* Reference Line for the peak point at $75 */}
          <ReferenceLine x="$75" stroke="#10b981" strokeWidth={1.5} strokeDasharray="3 3" label={{ value: 'Optimal Price ($75)', fill: '#10b981', fontSize: 10, position: 'top' }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
