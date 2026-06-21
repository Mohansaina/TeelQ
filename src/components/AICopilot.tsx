"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, ArrowRight } from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: Date;
}

const PRESETS = [
  { q: "Why should I increase prices on Saturday?", key: 'saturday' },
  { q: "Which tee times are underpriced?", key: 'underpriced' },
  { q: "Where am I losing revenue?", key: 'leaks' }
];

const RESPONSES: { [key: string]: string } = {
  saturday: `### 🚀 Saturday Peak Demand Strategy
Saturday morning tee times (07:00 AM - 11:00 AM) are currently underpriced relative to demand.

**Key Data Insights:**
* **98% Sellout Rate:** Historical logs show these slots sell out regardless of wind or mild overcast conditions.
* **Low Price Sensitivity:** Golfers booking prime Saturday morning slots show the lowest elasticity coefficient (-0.12).
* **Weather Synergy:** When weather is "sunny", demand spikes 1.4x over standard weekends.

**Pricing Recommendations:**
1. **Implement peak surge premium:** Increase rate from **$65** to **$85** (+30% price adjustment) between 07:00 AM and 10:30 AM.
2. **Dynamic buffer:** Set a 10% premium when weather forecasts show sunny above 70°F.

**Projected Revenue Impact:**
* **+$4,850** in monthly revenue (assuming 94% occupancy is maintained at the higher price point).`,

  underpriced: `### 🔍 Underpriced Opportunity Slots
We detected several high-occupancy windows currently sold at basic flat rates.

**Identified Slots:**
1. **Friday Mid-Mornings (08:30 AM - 10:30 AM):**
   * *Current:* $50 (standard weekday rate).
   * *Metric:* **88% occupancy rate**.
   * *Recommendation:* Adjust to **$65** (+30%). 
2. **Sunday Mid-Day (11:30 AM - 01:30 PM):**
   * *Current:* $55 (standard afternoon rate).
   * *Metric:* **82% occupancy rate**.
   * *Recommendation:* Adjust to **$70** (+27%).

**Projected Revenue Impact:**
* **+$2,100 / month** in pure net margin with zero loss in utilization.`,

  leaks: `### ⚠️ Revenue Leakage Diagnostic
Your primary revenue losses stem from flat, static pricing during low-occupancy windows and rigid pricing during poor weather.

**Top 2 Revenue Leaks:**

1. **Mid-Week Twilight Slots (Tuesday/Wednesday after 04:00 PM):**
   * *The Problem:* flat $50 pricing leads to only **21% occupancy** due to daylight restrictions.
   * *The Fix:* Drop pricing to **$40** (-20% promotional discount).
   * *Impact:* Expected occupancy will increase by **40%** (more than offsetting the price drop).
   
2. **Rainy Weather Dead Weight:**
   * *The Problem:* Bookings drop by **75%** on rainy days, yet prices remain at $50.
   * *The Fix:* Implement a weather-triggered **30% rainy-day discount** ($35 rounds). 
   * *Impact:* Captures resilient core golfers and drives F&B clubhouse traffic.

**Combined Monthly Recovery:**
* **+$3,250 / month** recovered.`
};

export default function AICopilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello! I am your TeeIQ Revenue Copilot. I analyze your booking logs, weather forecasts, and price elasticity curves to maximize tee-time yields. 

Click one of the quick questions below or type a query to analyze your performance!`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSend = (text: string, presetKey?: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMsgId = `u-${Date.now()}`;
    setMessages(prev => [...prev, {
      id: userMsgId,
      sender: 'user',
      text: text,
      timestamp: new Date()
    }]);

    if (!presetKey) {
      setInput('');
    }

    setIsThinking(true);

    // Simulate AI thinking time
    setTimeout(() => {
      let aiResponseText = `I processed your question: "${text}". 

Based on current golf course booking trends, your primary opportunities involve setting **weekend peak morning premiums** (+$15/round) and **weekday twilight promotional pricing** (-20%) to fill underutilized slots. 

For a deeper analysis, please select one of our structured diagnostics, such as "Why should I increase prices on Saturday?" or "Where am I losing revenue?".`;

      if (presetKey && RESPONSES[presetKey]) {
        aiResponseText = RESPONSES[presetKey];
      } else {
        // Simple search matches
        const query = text.toLowerCase();
        if (query.includes('saturday') || query.includes('weekend')) {
          aiResponseText = RESPONSES.saturday;
        } else if (query.includes('underpriced') || query.includes('cheap') || query.includes('low price')) {
          aiResponseText = RESPONSES.underpriced;
        } else if (query.includes('losing') || query.includes('leak') || query.includes('waste')) {
          aiResponseText = RESPONSES.leaks;
        }
      }

      setMessages(prev => [...prev, {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiResponseText,
        timestamp: new Date()
      }]);
      setIsThinking(false);
    }, 850);
  };

  // Convert markdown-like response snippets to renderable HTML nodes safely
  const renderMessageText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-base font-bold text-accent mt-3 mb-2">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={idx} className="text-sm font-bold text-foreground mt-2">{line.replace(/\*\*/g, '')}</p>;
      }
      if (line.startsWith('* ')) {
        const parts = line.replace('* ', '').split('**');
        return (
          <li key={idx} className="text-xs list-disc ml-5 my-1 text-muted-foreground">
            {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-foreground font-semibold">{part}</strong> : part)}
          </li>
        );
      }
      
      // Inline bold parser
      const boldParts = line.split('**');
      if (boldParts.length > 1) {
        return (
          <p key={idx} className="text-xs text-muted-foreground my-1 leading-relaxed">
            {boldParts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-foreground font-bold">{part}</strong> : part)}
          </p>
        );
      }

      return <p key={idx} className="text-xs text-muted-foreground my-1 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="glass-panel border border-border rounded-2xl h-[550px] flex flex-col justify-between overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-muted/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
            <Sparkles className="w-4 h-4 animate-pulse-subtle" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">AI Revenue Copilot</h3>
            <div className="text-[10px] text-primary flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
              Online & Ready
            </div>
          </div>
        </div>
      </div>

      {/* Messages Log */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${
              msg.sender === 'user' 
                ? 'bg-secondary border-border text-foreground' 
                : 'bg-primary/10 border-primary/20 text-primary'
            }`}>
              {msg.sender === 'user' ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
            </div>
            
            <div className={`p-3.5 rounded-2xl text-xs space-y-1.5 ${
              msg.sender === 'user' 
                ? 'bg-primary text-primary-foreground font-medium rounded-tr-none' 
                : 'bg-muted/70 text-muted-foreground rounded-tl-none border border-border/40'
            }`}>
              {msg.sender === 'user' ? msg.text : renderMessageText(msg.text)}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className="bg-muted/70 p-4 rounded-2xl rounded-tl-none border border-border/40 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer / Preset Prompts and Input */}
      <div className="p-4 border-t border-border bg-muted/20 space-y-3">
        {/* Preset Pills */}
        {messages.length === 1 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Suggested Questions</div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => handleSend(p.q, p.key)}
                  className="px-3 py-1.5 rounded-lg border border-border/80 text-[11px] font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground hover:border-primary/50 transition-all flex items-center gap-1.5 group"
                >
                  {p.q}
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Text Area Input */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center gap-2 bg-secondary border border-border rounded-xl p-1.5 focus-within:border-primary/50 transition-all"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Copilot about pricing strategies..."
            className="flex-1 bg-transparent border-none text-xs focus:ring-0 outline-none px-2 text-foreground placeholder-muted-foreground"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] transition-all shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
