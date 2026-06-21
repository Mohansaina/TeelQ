"use client";

import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';

export default function RevenueSimulator() {
  const [currentPrice, setCurrentPrice] = useState(60);
  const [recommendedPrice, setRecommendedPrice] = useState(75);
  const [occupancy, setOccupancy] = useState(65); // baseline occupancy %

  // Simulated elasticity factor: for every $1 above baseline, occupancy drops 0.5%
  // for every $1 below, occupancy increases 0.4% (up to 100%)
  const [projectedOccupancy, setProjectedOccupancy] = useState(65);

  useEffect(() => {
    const priceDiff = recommendedPrice - currentPrice;
    let newOcc = occupancy;
    if (priceDiff > 0) {
      newOcc = Math.max(10, occupancy - (priceDiff * 0.6)); // Drop occupancy
    } else {
      newOcc = Math.min(100, occupancy - (priceDiff * 0.4)); // Increase occupancy
    }
    setProjectedOccupancy(Math.round(newOcc));
  }, [currentPrice, recommendedPrice, occupancy]);

  // Calculations (Scaled to represent standard monthly course volume: 2,500 tee times per month)
  const MONTHLY_ROUNDS = 2200;
  
  const currentRevenue = MONTHLY_ROUNDS * (occupancy / 100) * currentPrice;
  const projectedRevenue = MONTHLY_ROUNDS * (projectedOccupancy / 100) * recommendedPrice;
  const netIncrease = projectedRevenue - currentRevenue;
  const percentageIncrease = currentRevenue > 0 ? (netIncrease / currentRevenue) * 100 : 0;

  // Generate live elasticity chart data based on current baseline settings
  const pricePoints = [30, 45, 60, 75, 90, 105, 120, 135, 150];
  const chartData = pricePoints.map(p => {
    const priceDiff = p - currentPrice;
    let newOcc = occupancy;
    if (priceDiff > 0) {
      newOcc = Math.max(10, occupancy - (priceDiff * 0.6));
    } else {
      newOcc = Math.min(100, occupancy - (priceDiff * 0.4));
    }
    const yieldRevenue = MONTHLY_ROUNDS * (newOcc / 100) * p;
    return {
      price: `$${p}`,
      val: p,
      revenue: Math.round(yieldRevenue),
      occupancy: Math.round(newOcc)
    };
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
      {/* Simulation Dashboard */}
      <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col justify-between space-y-6">
        <div>
          <h3 className="text-lg font-bold mb-1 text-foreground">Pricing & Volume Simulator</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Drag the sliders to test custom pricing strategy boundaries. Adjusting pricing models will dynamically adjust expected occupancy rates based on historical price elasticity.
          </p>
        </div>

        {/* Sliders Container */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Baseline Price Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-muted-foreground uppercase">Current Rate</label>
              <span className="text-sm font-bold text-primary">${currentPrice} / round</span>
            </div>
            <input
              type="range"
              min="30"
              max="150"
              step="5"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(parseInt(e.target.value))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
              <span>$30</span>
              <span>$90</span>
              <span>$150</span>
            </div>
          </div>

          {/* Recommended/Simulated Target Price Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-muted-foreground uppercase">Target Dynamic Rate</label>
              <span className="text-sm font-bold text-accent">${recommendedPrice} / round</span>
            </div>
            <input
              type="range"
              min="30"
              max="150"
              step="5"
              value={recommendedPrice}
              onChange={(e) => setRecommendedPrice(parseInt(e.target.value))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
              <span>$30</span>
              <span>$90</span>
              <span>$150</span>
            </div>
          </div>

          {/* Baseline Occupancy Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-muted-foreground uppercase">Baseline Occupancy</label>
              <span className="text-sm font-bold text-primary">{occupancy}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={occupancy}
              onChange={(e) => setOccupancy(parseInt(e.target.value))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
              <span>10%</span>
              <span>55%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Live Elasticity Simulation Curve */}
        <div className="h-56 w-full pt-4">
          <div className="text-[11px] font-bold text-muted-foreground uppercase mb-2">Live Price Elasticity Projection</div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="simGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.01}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="price" stroke="#8aa598" fontSize={10} tickLine={false} />
              <YAxis stroke="#8aa598" fontSize={10} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111b15', border: '1px solid #1f3428', borderRadius: '12px' }}
                labelClassName="text-muted-foreground text-xs font-semibold"
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(value: any) => [formatCurrency(Number(value || 0)), 'Yield']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" fillOpacity={1} fill="url(#simGlow)" />
              <ReferenceLine x={`$${recommendedPrice}`} stroke="#34d399" strokeWidth={1.5} strokeDasharray="3 3" />
              <ReferenceLine x={`$${currentPrice}`} stroke="#6b7280" strokeWidth={1} strokeDasharray="2 2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Yield Outputs Card */}
      <div className="flex flex-col space-y-6">
        {/* Metric breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col justify-between flex-grow">
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Simulator Output</span>
            <h4 className="text-xl font-extrabold mt-1 text-foreground">Projected Revenue Lift</h4>
          </div>

          <div className="space-y-6 my-6">
            {/* Baseline Card */}
            <div>
              <div className="text-xs text-muted-foreground font-semibold flex justify-between">
                <span>Baseline Revenue ({occupancy}% occupancy)</span>
                <span>{formatCurrency(currentRevenue)}</span>
              </div>
              <div className="w-full bg-secondary h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-muted-foreground/60 h-full rounded-full" style={{ width: `${occupancy}%` }} />
              </div>
            </div>

            {/* Target Card */}
            <div>
              <div className="text-xs font-semibold flex justify-between text-accent">
                <span>AI Optimized Yield ({projectedOccupancy}% occupancy)</span>
                <span className="font-bold">{formatCurrency(projectedRevenue)}</span>
              </div>
              <div className="w-full bg-secondary h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-accent h-full rounded-full" style={{ width: `${projectedOccupancy}%` }} />
              </div>
            </div>
          </div>

          {/* Revenue Lift Highlight */}
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold text-primary uppercase tracking-wider">Estimated Monthly Lift</div>
              <div className="text-2xl font-black text-foreground">{netIncrease >= 0 ? '+' : ''}{formatCurrency(netIncrease)}</div>
            </div>
            <div className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${netIncrease >= 0 ? 'bg-primary text-primary-foreground' : 'bg-red-500/20 text-red-400'}`}>
              {netIncrease >= 0 ? '+' : ''}{percentageIncrease.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
