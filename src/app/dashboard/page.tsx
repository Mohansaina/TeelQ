"use client";

import React, { useState, useEffect } from 'react';
import { 
  getDb, 
  resetDb, 
  uploadBookingsDb 
} from '../../services/supabase';
import { BookingRecord } from '../../services/demoData';
import { 
  calculateMetrics, 
  calculateRecommendation, 
  CourseMetrics 
} from '../../services/pricingEngine';
import Sidebar from '../../components/Sidebar';
import { 
  RevenueForecastChart, 
  DemandTrendsChart, 
  OccupancyHeatmap, 
  PriceOptimizationCurve 
} from '../../components/Charts';
import CSVUpload from '../../components/CSVUpload';
import RevenueSimulator from '../../components/RevenueSimulator';
import AICopilot from '../../components/AICopilot';
import { 
  TrendingUp, 
  ArrowUpRight, 
  Users, 
  DollarSign, 
  CloudSun, 
  AlertTriangle,
  Bot
} from 'lucide-react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dbData, setDbData] = useState<ReturnType<typeof getDb> | null>(null);
  const [metrics, setMetrics] = useState<CourseMetrics | null>(null);

  // Initialize client-side data
  useEffect(() => {
    const db = getDb();
    setDbData(db);
    setMetrics(calculateMetrics(db.bookings));
  }, []);

  if (!dbData || !metrics) {
    return (
      <div className="bg-[#090e0b] min-h-screen text-[#ecf3f0] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-primary inline-block">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-muted-foreground">Calibrating AI dynamic models...</p>
        </div>
      </div>
    );
  }

  const handleUploadSuccess = (newBookings: Omit<BookingRecord, 'id' | 'occupancy_rate' | 'revenue'>[]) => {
    const updatedDb = uploadBookingsDb(newBookings);
    setDbData({ ...updatedDb });
    setMetrics(calculateMetrics(updatedDb.bookings));
  };

  const handleResetDb = () => {
    resetDb();
    const db = getDb();
    setDbData({ ...db });
    setMetrics(calculateMetrics(db.bookings));
  };

  // Get dynamic forecast cards: Upcoming morning slots
  // We can query specific slots from our booking dataset to make them realistic
  const getForecastSlots = () => {
    // Find sunny/overcast slots with high occupancy/demand to recommend increases
    const peakSlots = dbData.bookings
      .filter(b => b.bookings >= 35 && b.weather === 'sunny')
      .slice(-4)
      .map(b => {
        const rec = calculateRecommendation(b);
        return {
          time: b.tee_time + ' AM',
          score: rec.demandScore,
          rec: rec.action,
          diff: rec.priceDifference,
          impact: rec.priceDifference * b.bookings * 2.5 // scale factor
        };
      });
      
    if (peakSlots.length > 0) return peakSlots;
    
    // Fallback static mocks if filter returns empty
    return [
      { time: '08:00 AM', score: 95, rec: 'Increase Price', diff: 15, impact: 320 },
      { time: '08:40 AM', score: 88, rec: 'Increase Price', diff: 15, impact: 280 },
      { time: '09:20 AM', score: 82, rec: 'Increase Price', diff: 10, impact: 210 },
      { time: '10:00 AM', score: 78, rec: 'Maintain Price', diff: 0, impact: 0 },
    ];
  };

  // Get dynamic underperforming slots: late afternoon or weekday quiet periods
  const getUnderperformingSlots = () => {
    const weakSlots = dbData.bookings
      .filter(b => b.bookings <= 12 && b.day_of_week !== 'Saturday' && b.day_of_week !== 'Sunday')
      .slice(-4)
      .map(b => {
        const rec = calculateRecommendation(b);
        return {
          slot: `${b.day_of_week} ${parseInt(b.tee_time.split(':')[0], 10) >= 12 ? (parseInt(b.tee_time.split(':')[0], 10) === 12 ? '12 PM' : `${parseInt(b.tee_time.split(':')[0], 10) - 12} PM`) : `${parseInt(b.tee_time.split(':')[0], 10)} AM`}`,
          score: rec.demandScore,
          rec: `Decrease price 15%`,
          fill: '+40% occupancy'
        };
      });

    if (weakSlots.length > 0) return weakSlots;

    return [
      { slot: 'Tuesday 4:00 PM', score: 21, rec: 'Decrease price 15%', fill: '+40% occupancy' },
      { slot: 'Wednesday 4:20 PM', score: 24, rec: 'Decrease price 10%', fill: '+30% occupancy' },
      { slot: 'Thursday 3:40 PM', score: 29, rec: 'Decrease price 10%', fill: '+25% occupancy' },
      { slot: 'Monday 4:00 PM', score: 18, rec: 'Decrease price 20%', fill: '+50% occupancy' },
    ];
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="bg-[#090e0b] min-h-screen text-[#ecf3f0] font-sans flex overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={dbData.currentUser} />

      {/* Main Panel Content Area */}
      <main className="flex-1 overflow-y-auto h-screen relative pb-16">
        
        {/* Top Header Navbar */}
        <header className="h-16 border-b border-border/40 backdrop-blur-md bg-background/80 px-8 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h2 className="text-sm font-bold text-foreground">Pine Valley Country Club</h2>
            <div className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Dynamic Yield Engine Enabled
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-secondary text-[11px] font-bold text-muted-foreground uppercase border border-border">
              {dbData.currentUser.role} Control
            </span>
          </div>
        </header>

        {/* Dynamic Inner Tab View */}
        <div className="p-8 max-w-7xl mx-auto space-y-8">
          
          {activeTab === 'dashboard' && (
            <>
              {/* TOP ROW: Opportunity KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Revenue Opportunity Card */}
                <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col justify-between h-[155px]">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Revenue Opportunity</span>
                      <h4 className="text-2xl font-black text-foreground mt-1">{formatCurrency(metrics.projectedMonthlyRevenue)}</h4>
                    </div>
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/40 pt-4">
                    <span className="text-xs text-muted-foreground font-medium">Potential Increase</span>
                    <span className="text-xs font-bold text-primary flex items-center gap-0.5">
                      <ArrowUpRight className="w-4 h-4" />
                      +{formatCurrency(metrics.potentialIncrease)} ({metrics.potentialIncreasePercentage}%)
                    </span>
                  </div>
                </div>

                {/* Monthly Baseline Revenue Card */}
                <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col justify-between h-[155px]">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Baseline Revenue</span>
                      <h4 className="text-2xl font-black text-foreground mt-1">{formatCurrency(metrics.currentMonthlyRevenue)}</h4>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary text-muted-foreground">
                      <DollarSign className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/40 pt-4">
                    <span className="text-xs text-muted-foreground font-medium">Pricing Model</span>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Static Green Fees</span>
                  </div>
                </div>

                {/* Occupancy Card */}
                <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col justify-between h-[155px]">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Average Occupancy</span>
                      <h4 className="text-2xl font-black text-foreground mt-1">{Math.round(metrics.averageOccupancy * 100)}%</h4>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary text-primary">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/40 pt-4">
                    <span className="text-xs text-muted-foreground font-medium">Weather Defended</span>
                    <span className="text-xs font-bold text-primary flex items-center gap-1">
                      <CloudSun className="w-4 h-4" />
                      Climate Responsive
                    </span>
                  </div>
                </div>
              </div>

              {/* SECOND ROW: Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Forecast */}
                <div className="glass-panel p-6 rounded-2xl border border-border">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">Revenue Optimization Forecast</h3>
                      <p className="text-[11px] text-muted-foreground">15-day projected dynamic yield vs static baseline</p>
                    </div>
                  </div>
                  <RevenueForecastChart data={dbData.bookings} />
                </div>

                {/* Demand Trends */}
                <div className="glass-panel p-6 rounded-2xl border border-border">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">Hourly Demand Velocity</h3>
                      <p className="text-[11px] text-muted-foreground">Average demand score compiled over active tee hours</p>
                    </div>
                  </div>
                  <DemandTrendsChart data={dbData.bookings} />
                </div>
              </div>

              {/* THIRD ROW: Heatmap & Price optimization */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Heatmap */}
                <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Occupancy Heatmap</h3>
                    <p className="text-[11px] text-muted-foreground mb-4">Historical utilization rate mapped across calendar days and times</p>
                  </div>
                  <OccupancyHeatmap data={dbData.bookings} />
                </div>

                {/* Price Elasticity Curve */}
                <div className="glass-panel p-6 rounded-2xl border border-border">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Price Optimization Yield Curve</h3>
                    <p className="text-[11px] text-muted-foreground mb-6">Total monthly revenue projection relative to pricing tiers</p>
                  </div>
                  <PriceOptimizationCurve data={dbData.bookings} />
                </div>
              </div>

              {/* FOURTH ROW: Recommendations Grid, Underperforming Slots, AI Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Demand Forecast List Card */}
                <div className="glass-panel p-6 rounded-2xl border border-border col-span-1 lg:col-span-2">
                  <h3 className="text-sm font-bold text-foreground mb-4">Upcoming Dynamic Pricing Recommendations</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border/40 text-[10px] font-bold text-muted-foreground uppercase">
                          <th className="pb-3">Time</th>
                          <th className="pb-3 text-center">Demand Score</th>
                          <th className="pb-3 text-center">AI Recommendation</th>
                          <th className="pb-3 text-right">Revenue Impact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/25">
                        {getForecastSlots().map((slot, index) => (
                          <tr key={index} className="text-xs text-muted-foreground">
                            <td className="py-3 font-semibold text-foreground">{slot.time}</td>
                            <td className="py-3 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                slot.score >= 80 ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'
                              }`}>
                                {slot.score}/100
                              </span>
                            </td>
                            <td className="py-3 text-center">
                              <span className={`px-2 py-1 rounded font-bold ${
                                slot.rec === 'Increase Price' ? 'text-accent' : 'text-foreground'
                              }`}>
                                {slot.rec} (+${slot.diff})
                              </span>
                            </td>
                            <td className="py-3 text-right text-primary font-bold">
                              +{formatCurrency(slot.impact)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* AI Insights & Underperforming Slots */}
                <div className="space-y-6">
                  {/* AI Insights Panel */}
                  <div className="glass-panel p-6 rounded-2xl border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <Bot className="w-4.5 h-4.5 text-primary" />
                      <h3 className="text-sm font-bold text-foreground">AI Revenue Insights</h3>
                    </div>
                    <div className="space-y-3.5 text-xs text-muted-foreground leading-relaxed">
                      <div className="p-3 rounded-lg bg-secondary/40 border border-border/40">
                        &quot;Saturday morning tee times consistently sell out. Consider increasing pricing by 15-20%.&quot;
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/40 border border-border/40">
                        &quot;Tuesday afternoon slots show weak demand. Promotional pricing (-15%) may improve utilization.&quot;
                      </div>
                    </div>
                  </div>

                  {/* Underperforming Slots Card */}
                  <div className="glass-panel p-6 rounded-2xl border border-border">
                    <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-accent" />
                      Underperforming Slots
                    </h3>
                    <div className="space-y-3">
                      {getUnderperformingSlots().slice(0, 2).map((slot, index) => (
                        <div key={index} className="flex justify-between items-center text-xs p-3 rounded-xl border border-border bg-secondary/20">
                          <div>
                            <div className="font-bold text-foreground">{slot.slot}</div>
                            <div className="text-[10px] text-muted-foreground">Demand score: {slot.score}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-accent">{slot.rec}</div>
                            <div className="text-[10px] text-muted-foreground">{slot.fill}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </>
          )}

          {activeTab === 'simulator' && (
            <RevenueSimulator />
          )}

          {activeTab === 'upload' && (
            <CSVUpload 
              onUploadSuccess={handleUploadSuccess} 
              onReset={handleResetDb} 
              currentRecordsCount={dbData.bookings.length} 
            />
          )}

          {activeTab === 'copilot' && (
            <div className="max-w-4xl mx-auto">
              <AICopilot />
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
