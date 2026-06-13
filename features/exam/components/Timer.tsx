"use client";

import { useEffect, useRef } from "react";
import { Clock } from "lucide-react";

interface TimerProps {
  remainingTime: number | null;
  setRemainingTime: React.Dispatch<React.SetStateAction<number | null>>;
  onTimeout: () => void;
}

export default function Timer({ remainingTime, setRemainingTime, onTimeout }: TimerProps) {
  const onTimeoutRef = useRef(onTimeout);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (remainingTime === null || remainingTime <= 0) return;

    const interval = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev === null) return null;
        if (prev <= 1000) {
          clearInterval(interval);
          onTimeoutRef.current();
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remainingTime, setRemainingTime]);

  if (remainingTime === null) return null;

  const totalSecs = Math.floor(remainingTime / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  const isLowTime = remainingTime < 5 * 60 * 1000;

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-bold select-none transition-all ${
      isLowTime
        ? "bg-error/10 border-error/30 text-error animate-pulse"
        : "bg-base-300 border-base-content/10 text-base-content"
    }`}>
      <Clock className="h-4 w-4 shrink-0" />
      <span>{timeStr}</span>
    </div>
  );
}
