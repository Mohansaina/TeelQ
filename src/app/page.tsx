"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  TrendingUp, 
  CloudSun, 
  BarChart3, 
  Compass, 
  Zap, 
  ChevronRight, 
  Check, 
  Maximize2,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function LandingPage() {
  const [calcPrice, setCalcPrice] = useState(60);
  const [calcRounds, setCalcRounds] = useState(2500);
  
  // Calculate simulated revenue lift
  const staticRevenue = calcPrice * calcRounds;
  // AI dynamic optimization yields ~22% lift on average
  const optimizedRevenue = Math.round(staticRevenue * 1.22);
  const revenueLift = optimizedRevenue - staticRevenue;

  const features = [
    {
      title: "Predictive Demand Forecasting",
      desc: "Our machine learning models analyze 10,000+ historical tee-time logs alongside seasonal shifts to predict golfer traffic with 94% accuracy.",
      icon: Compass
    },
    {
      title: "Dynamic Pricing Suggestions",
      desc: "Automatically calculate optimal rate shifts (+30% surcharge on prime Saturday mornings or -20% fill discounts on quiet weekdays).",
      icon: TrendingUp
    },
    {
      title: "Interactive What-If Simulation",
      desc: "Test rate boundaries, price floors, and caps. Recalculate your projected yield immediately based on historical elasticity curves.",
      icon: Maximize2
    },
    {
      title: "Granular Booking Analytics",
      desc: "Drill down into slot-by-slot metrics, peak sellout windows, and underperforming time frames to uncover hidden revenue pools.",
      icon: BarChart3
    },
    {
      title: "Weather-Aware Optimization",
      desc: "Instantly calibrate rates based on weather trends. Trigger dynamic rain-day or twilight promotions to defend green-fee yields.",
      icon: CloudSun
    },
    {
      title: "AI Revenue Copilot Integration",
      desc: "Ask our conversational revenue agent business questions like 'Where am I losing revenue?' and get instant, structured audits.",
      icon: Zap
    }
  ];

  return (
    <div className="bg-[#090e0b] min-h-screen text-[#ecf3f0] selection:bg-primary selection:text-primary-foreground font-sans overflow-x-hidden">
      {/* Top Navbar Header */}
      <header className="border-b border-border/40 backdrop-blur-md bg-background/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
                <path d="M12 2a10 10 0 0 0-10 10c0 4.29 2.71 7.95 6.5 9.3V21a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v.3c3.79-1.35 6.5-5.01 6.5-9.3A10 10 0 0 0 12 2Z" />
                <circle cx="12" cy="9" r="2" />
              </svg>
            </div>
            <span className="font-bold text-lg tracking-tight text-foreground">TeeIQ</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <a href="#features" className="hover:text-primary transition-all">Features</a>
            <a href="#simulator" className="hover:text-primary transition-all">Revenue Lift Calculator</a>
            <a href="#pricing" className="hover:text-primary transition-all">Pricing Plans</a>
          </nav>

          <Link 
            href="/dashboard" 
            className="px-4 py-2 text-xs font-bold bg-primary text-primary-foreground rounded-lg hover:scale-[1.03] active:scale-[0.97] transition-all flex items-center gap-1.5 shadow-[0_4px_16px_-4px_rgba(16,185,129,0.3)]"
          >
            Launch Platform
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 max-w-7xl mx-auto text-center overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10" />
        
        <span className="px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-xs font-bold text-primary inline-flex items-center gap-1.5 mb-6 animate-pulse-subtle uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered Surge Pricing for Golf Courses
        </span>
        
        <h1 className="text-4xl md:text-6xl font-black tracking-tight max-w-4xl mx-auto leading-[1.1] text-foreground">
          Increase Golf Course Revenue with <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">AI-Powered Dynamic Pricing</span>
        </h1>
        
        <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mt-6 leading-relaxed">
          Predict player demand, optimize tee-time pricing in real-time, and maximize overall revenue yields automatically. Stop leaving money on the table.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-10">
          <Link
            href="/dashboard"
            className="px-7 py-4 text-sm font-bold bg-primary text-primary-foreground rounded-xl hover:scale-[1.03] active:scale-[0.97] transition-all shadow-[0_10px_30px_-6px_rgba(16,185,129,0.4)] flex items-center gap-2"
          >
            Start Free Analysis
            <ArrowRight className="w-4.5 h-4.5" />
          </Link>
          <a
            href="#simulator"
            className="px-7 py-4 text-sm font-bold border border-border/80 rounded-xl hover:bg-secondary/40 hover:border-primary/40 transition-all flex items-center gap-2"
          >
            Calculate Your Lift
          </a>
        </div>
      </section>

      {/* Comparative Problem vs Solution block */}
      <section className="py-16 border-y border-border/20 bg-muted/10 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-black text-foreground">The Pricing Paradigm Shift</h2>
            <p className="text-sm text-muted-foreground mt-2">Why modern clubs are moving away from rigid, static green fee rates.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* The Problem */}
            <div className="glass-panel p-8 rounded-2xl border border-destructive/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/5 rounded-full blur-2xl" />
              <span className="px-2.5 py-1 rounded bg-destructive/10 text-destructive text-[10px] font-bold uppercase tracking-wider">The Problem</span>
              <h3 className="text-xl font-bold mt-4 mb-2 text-foreground">Rigid Static Pricing</h3>
              <p className="text-xs text-muted-foreground mb-6 leading-relaxed">Selling tee times at the same price regardless of booking rates, prime weather trends, or weekend surges.</p>
              <ul className="space-y-3 text-xs text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-destructive font-bold mt-0.5">✕</span>
                  <span><strong>Lost Premium Margin:</strong> Sunny Saturday mornings sell out in minutes, indicating players would pay 20-30% more.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive font-bold mt-0.5">✕</span>
                  <span><strong>Empty Off-Peak Slots:</strong> Tuesday 4 PM slots remain completely empty because the price threshold is too high.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive font-bold mt-0.5">✕</span>
                  <span><strong>Weather Losses:</strong> Sudden rainfall clears the course completely; static rates prevent fast rainy-day promotional pricing.</span>
                </li>
              </ul>
            </div>

            {/* The Solution */}
            <div className="glass-panel p-8 rounded-2xl border border-primary/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl" />
              <span className="px-2.5 py-1 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">The Solution</span>
              <h3 className="text-xl font-bold mt-4 mb-2 text-foreground">TeeIQ AI Pricing Engine</h3>
              <p className="text-xs text-muted-foreground mb-6 leading-relaxed">Intelligently balancing rates continuously based on historical occupancies, day of week, weather, and seasonality.</p>
              <ul className="space-y-3 text-xs text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold mt-0.5">✓</span>
                  <span><strong>Peak Hour Capture:</strong> Automatically triggers a +$20 surcharge on Saturday mornings, increasing gross yield.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold mt-0.5">✓</span>
                  <span><strong>Off-Peak Volume Boost:</strong> Drops rates by 15-20% for late weekday tee times, increasing fill rates by 40%.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold mt-0.5">✓</span>
                  <span><strong>Weather Defensibility:</strong> Triggers rainy-day promos instantly to secure hardcore golfers and drive clubhouse F&B sales.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-black text-foreground">A Complete Yield Optimization Suite</h2>
          <p className="text-sm text-muted-foreground mt-3">
            TeeIQ packages industrial-grade machine learning algorithms into a polished, easy-to-use control dashboard designed for golf course operators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div key={idx} className="glass-panel p-6 rounded-2xl border border-border glass-panel-hover flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold mb-2 text-foreground">{f.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Landing Calculator */}
      <section id="simulator" className="py-20 bg-muted/10 border-y border-border/20 px-6 relative">
        <div className="absolute top-1/2 left-1/3 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[90px] pointer-events-none -z-10" />
        
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 items-center">
          <div>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Revenue Simulator</span>
            <h2 className="text-3xl font-black mt-2 mb-4 text-foreground">Quantify Your AI Revenue Lift</h2>
            <p className="text-xs text-muted-foreground leading-relaxed mb-8">
              Adjust your average round price and monthly bookings to calculate the potential revenue increases achieved by switching to {"TeeIQ's"} dynamic pricing algorithms. 
              On average, course operators experience a **22% increase** in gross green-fee revenues.
            </p>

            <div className="space-y-6">
              {/* Slider 1 */}
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase">
                  <span>Average Baseline Round Price</span>
                  <span className="text-primary font-bold">${calcPrice}</span>
                </div>
                <input 
                  type="range" 
                  min="30" 
                  max="150" 
                  step="5" 
                  value={calcPrice} 
                  onChange={(e) => setCalcPrice(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary" 
                />
              </div>

              {/* Slider 2 */}
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase">
                  <span>Estimated Monthly Rounds Played</span>
                  <span className="text-primary font-bold">{calcRounds.toLocaleString()}</span>
                </div>
                <input 
                  type="range" 
                  min="500" 
                  max="5000" 
                  step="100" 
                  value={calcRounds} 
                  onChange={(e) => setCalcRounds(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary" 
                />
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col justify-between h-[340px]">
            <div>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Projected Monthly Yield</span>
              <h3 className="text-xl font-bold mt-1 text-foreground">Estimated Revenue Gains</h3>
            </div>
            
            <div className="space-y-4 my-4">
              <div className="flex justify-between text-xs text-muted-foreground font-semibold">
                <span>Static Pricing Revenue:</span>
                <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(staticRevenue)}</span>
              </div>
              <div className="flex justify-between text-sm text-accent font-bold">
                <span>TeeIQ AI Revenue:</span>
                <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(optimizedRevenue)}</span>
              </div>
              <div className="border-t border-border/60 pt-3 flex justify-between items-center">
                <span className="text-xs text-muted-foreground font-bold uppercase">Estimated Lift</span>
                <span className="text-2xl font-black text-primary">+{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(revenueLift)}</span>
              </div>
            </div>

            <Link
              href="/dashboard"
              className="w-full py-3 bg-primary text-primary-foreground font-bold text-center rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_16px_rgba(16,185,129,0.3)] text-xs flex items-center justify-center gap-1.5"
            >
              Verify with Your Booking CSV
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Pricing Tiers</span>
          <h2 className="text-3xl font-black mt-2 text-foreground">Predictable Pricing for Any Course size</h2>
          <p className="text-sm text-muted-foreground mt-3">Select the package that fits your operations. All plans include automated data ingestion checks.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Plan 1 */}
          <div className="glass-panel p-8 rounded-2xl border border-border flex flex-col justify-between h-[500px]">
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase">Starter</span>
              <div className="text-3xl font-black mt-2 text-foreground">$299<span className="text-xs text-muted-foreground font-semibold"> / month</span></div>
              <p className="text-xs text-muted-foreground mt-3">Ideal for single, local 9-hole or low-traffic public courses.</p>
              
              <ul className="space-y-3 mt-6 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>1 Active Golf Course</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Weekly Booking CSV Uploads</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Standard Demand Forecasting</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Basic Dynamic Pricing Recommendations</span></li>
              </ul>
            </div>
            <Link href="/dashboard" className="w-full py-3 border border-border text-center rounded-xl text-xs font-bold hover:bg-secondary transition-all">Start 14-Day Free Trial</Link>
          </div>

          {/* Plan 2 */}
          <div className="glass-panel p-8 rounded-2xl border-2 border-primary relative flex flex-col justify-between h-[500px] shadow-[0_15px_40px_-10px_rgba(16,185,129,0.15)]">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest rounded-full">Most Popular</span>
            <div>
              <span className="text-xs font-bold text-primary uppercase">Professional</span>
              <div className="text-3xl font-black mt-2 text-foreground">$599<span className="text-xs text-muted-foreground font-semibold"> / month</span></div>
              <p className="text-xs text-muted-foreground mt-3">Best for standard 18-hole country clubs and semi-private clubs.</p>
              
              <ul className="space-y-3 mt-6 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Up to 3 Active Golf Courses</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Daily CSV Retraining uploads</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Real-Time Weather Pricing Alerts</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Interactive What-If Simulation Suite</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>AI Revenue Copilot Chat Assistant</span></li>
              </ul>
            </div>
            <Link href="/dashboard" className="w-full py-3 bg-primary text-primary-foreground text-center rounded-xl text-xs font-bold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_16px_rgba(16,185,129,0.3)]">Start 14-Day Free Trial</Link>
          </div>

          {/* Plan 3 */}
          <div className="glass-panel p-8 rounded-2xl border border-border flex flex-col justify-between h-[500px]">
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase">Enterprise</span>
              <div className="text-3xl font-black mt-2 text-foreground">Custom</div>
              <p className="text-xs text-muted-foreground mt-3">Designed for multi-course golf operators and hospitality groups.</p>
              
              <ul className="space-y-3 mt-6 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Unlimited Golf Courses</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Automated API Integrations (PMS Sync)</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>Dedicated Machine Learning Models</span></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /><span>SLA Support & Dedicated Revenue Manager</span></li>
              </ul>
            </div>
            <Link href="/dashboard" className="w-full py-3 border border-border text-center rounded-xl text-xs font-bold hover:bg-secondary transition-all">Contact Enterprise Sales</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-muted/10 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path d="M12 2a10 10 0 0 0-10 10c0 4.29 2.71 7.95 6.5 9.3V21a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v.3c3.79-1.35 6.5-5.01 6.5-9.3A10 10 0 0 0 12 2Z" />
                <circle cx="12" cy="9" r="2" />
              </svg>
            </div>
            <span className="font-bold text-sm tracking-tight text-foreground">TeeIQ</span>
          </div>

          <div className="text-[11px] text-muted-foreground">
            © {new Date().getFullYear()} TeeIQ Revenue Systems Inc. All rights reserved. 
            <span className="mx-2">|</span> 
            <a href="#" className="hover:text-primary transition-all">Privacy Policy</a>
            <span className="mx-2">|</span> 
            <a href="#" className="hover:text-primary transition-all">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
