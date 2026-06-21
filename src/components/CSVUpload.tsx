"use client";

import React, { useState, useRef } from 'react';
import { UploadCloud, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { BookingRecord } from '../services/demoData';

interface CSVUploadProps {
  onUploadSuccess: (data: Omit<BookingRecord, 'id' | 'occupancy_rate' | 'revenue'>[]) => void;
  onReset: () => void;
  currentRecordsCount: number;
}

export default function CSVUpload({ onUploadSuccess, onReset, currentRecordsCount }: CSVUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'parsing' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [parsedCount, setParsedCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sanitization helper to protect against XSS/Formula injections
  const sanitizeString = (str: string): string => {
    // Strip HTML tag brackets and leading formula chars (=, +, -, @)
    let sanitized = str.replace(/[<>]/g, '').trim();
    if (sanitized.startsWith('=') || sanitized.startsWith('+') || sanitized.startsWith('-') || sanitized.startsWith('@')) {
      sanitized = sanitized.substring(1);
    }
    return sanitized;
  };

  const handleCSVParse = (text: string) => {
    try {
      const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
      if (lines.length < 2) {
        throw new Error("The CSV file must contain a header row and at least one data row.");
      }

      // Parse headers
      const headers = lines[0].split(',').map(h => sanitizeString(h.toLowerCase()));
      
      const requiredColumns = ['date', 'tee_time', 'bookings', 'price', 'weather', 'day_of_week'];
      const missing = requiredColumns.filter(col => !headers.includes(col));
      
      if (missing.length > 0) {
        throw new Error(`Missing required CSV columns: ${missing.join(', ')}`);
      }

      const colIndices = {
        date: headers.indexOf('date'),
        tee_time: headers.indexOf('tee_time'),
        bookings: headers.indexOf('bookings'),
        price: headers.indexOf('price'),
        weather: headers.indexOf('weather'),
        day_of_week: headers.indexOf('day_of_week')
      };

      const parsedRecords: Omit<BookingRecord, 'id' | 'occupancy_rate' | 'revenue'>[] = [];

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',');
        if (row.length < headers.length) continue; // skip malformed rows

        const date = sanitizeString(row[colIndices.date]);
        const tee_time = sanitizeString(row[colIndices.tee_time]);
        const weatherRaw = sanitizeString(row[colIndices.weather]).toLowerCase();
        const day_of_week = sanitizeString(row[colIndices.day_of_week]);
        
        const bookings = parseInt(row[colIndices.bookings], 10);
        const price = parseFloat(row[colIndices.price]);

        // Validate values
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          throw new Error(`Row ${i + 1}: Invalid date format. Use YYYY-MM-DD.`);
        }
        if (!/^\d{2}:\d{2}$/.test(tee_time)) {
          throw new Error(`Row ${i + 1}: Invalid tee_time format. Use HH:MM.`);
        }
        if (isNaN(bookings) || bookings < 0 || bookings > 40) {
          throw new Error(`Row ${i + 1}: Bookings must be a positive integer between 0 and 40.`);
        }
        if (isNaN(price) || price < 0) {
          throw new Error(`Row ${i + 1}: Price must be a positive number.`);
        }
        if (!['sunny', 'overcast', 'windy', 'rainy'].includes(weatherRaw)) {
          throw new Error(`Row ${i + 1}: Weather must be one of: sunny, overcast, windy, rainy.`);
        }

        parsedRecords.push({
          date,
          tee_time,
          bookings,
          price,
          weather: weatherRaw as 'sunny' | 'overcast' | 'windy' | 'rainy',
          day_of_week
        });
      }

      if (parsedRecords.length === 0) {
        throw new Error("No valid booking records were parsed from the CSV.");
      }

      setParsedCount(parsedRecords.length);
      onUploadSuccess(parsedRecords);
      setStatus('success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An error occurred while parsing the CSV file.';
      setErrorMsg(message);
      setStatus('error');
    }
  };

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setErrorMsg('Invalid file format. Please upload a CSV (.csv) file.');
      setStatus('error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) { // 2MB size limit
      setErrorMsg('File size too large. CSV file must be under 2MB.');
      setStatus('error');
      return;
    }

    setStatus('parsing');
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      handleCSVParse(text);
    };
    reader.onerror = () => {
      setErrorMsg('Could not read file.');
      setStatus('error');
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = 
      "date,tee_time,bookings,price,weather,day_of_week\n" +
      "2026-06-01,08:00,40,75,sunny,Saturday\n" +
      "2026-06-01,08:20,38,75,sunny,Saturday\n" +
      "2026-06-01,08:40,40,75,sunny,Saturday\n" +
      "2026-06-01,16:00,12,55,sunny,Saturday\n" +
      "2026-06-02,09:00,32,65,overcast,Sunday\n" +
      "2026-06-03,14:00,15,45,windy,Monday\n" +
      "2026-06-04,10:00,8,45,rainy,Tuesday\n";
      
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "teeiq_booking_sample.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl border border-border">
        <h3 className="text-lg font-bold mb-1 text-foreground">Upload Historical Booking CSV</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Upload your booking records to retrain the dynamic pricing AI models and update the dashboard recommendations in real-time.
        </p>

        {/* Drag and Drop Zone */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300 relative ${
            dragActive 
              ? 'border-primary bg-primary/10 scale-[0.99]' 
              : 'border-border/60 hover:border-primary/50 hover:bg-secondary/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-primary border border-border">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold">Drag & drop your CSV file here, or <span className="text-primary hover:underline">browse</span></p>
              <p className="text-xs text-muted-foreground mt-1">Columns required: date, tee_time, bookings, price, weather, day_of_week (Max 2MB)</p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap justify-between items-center gap-4 mt-6">
          <div className="text-xs text-muted-foreground font-semibold">
            Currently loaded: <span className="text-primary font-bold">{currentRecordsCount.toLocaleString()} booking rows</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={downloadSampleCSV}
              className="px-4 py-2 border border-border/80 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-secondary transition-all"
            >
              Get Sample Template CSV
            </button>
            <button
              onClick={onReset}
              className="px-4 py-2 border border-border/80 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-destructive hover:text-white hover:border-destructive transition-all flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset to Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Parse Status Notification Banner */}
      {status === 'parsing' && (
        <div className="glass-panel p-4 rounded-xl border border-primary/20 bg-primary/5 flex items-center gap-3">
          <div className="animate-spin text-primary">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div className="text-sm font-semibold">Processing booking records. Calibrating AI models...</div>
        </div>
      )}

      {status === 'success' && (
        <div className="glass-panel p-4 rounded-xl border border-primary/30 bg-emerald-950/20 flex items-center gap-3">
          <CheckCircle2 className="text-primary w-5 h-5 flex-shrink-0" />
          <div className="flex-1 text-sm">
            <span className="font-bold text-primary">Successfully processed!</span> Loaded <span className="font-bold">{parsedCount} tee-times</span>. Pricing optimization dashboard has been recalculated.
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="glass-panel p-4 rounded-xl border border-destructive/30 bg-destructive/5 flex items-center gap-3">
          <AlertCircle className="text-destructive w-5 h-5 flex-shrink-0" />
          <div className="flex-1 text-sm">
            <span className="font-bold text-destructive">Upload failed:</span> {errorMsg}
          </div>
        </div>
      )}
    </div>
  );
}
