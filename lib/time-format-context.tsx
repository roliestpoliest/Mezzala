"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type TimeFormat = "24h" | "12h";

interface TimeFormatContextType {
  format: TimeFormat;
  setFormat: (format: TimeFormat) => void;
  toggleFormat: () => void;
}

const TimeFormatContext = createContext<TimeFormatContextType | undefined>(undefined);

export function TimeFormatProvider({ children }: { children: ReactNode }) {
  const [format, setFormat] = useState<TimeFormat>("24h");

  const toggleFormat = () => {
    setFormat((prev) => (prev === "24h" ? "12h" : "24h"));
  };

  return (
    <TimeFormatContext.Provider value={{ format, setFormat, toggleFormat }}>
      {children}
    </TimeFormatContext.Provider>
  );
}

export function useTimeFormat() {
  const context = useContext(TimeFormatContext);
  if (!context) {
    throw new Error("useTimeFormat must be used within a TimeFormatProvider");
  }
  return context;
}

export function convertTime(time: string, format: TimeFormat): string {
  if (format === "24h") {
    return time;
  }

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
}
