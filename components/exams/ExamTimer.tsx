"use client";

import { useEffect, useState, useRef } from "react";
import { Clock } from "lucide-react";
import { clsx } from "clsx";

export function ExamTimer({
  durationMinutes,
  deadline,
  onExpire,
}: {
  durationMinutes: number;
  deadline?: Date | string | number | null;
  onExpire: () => void;
}) {
  const calculateRemaining = () => {
    if (deadline) {
      const targetMs = new Date(deadline).getTime();
      return Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
    }
    return durationMinutes * 60;
  };

  const [secondsLeft, setSecondsLeft] = useState(calculateRemaining);
  const expiredRef = useRef(false);

  useEffect(() => {
    setSecondsLeft(calculateRemaining());
    expiredRef.current = false;
  }, [deadline, durationMinutes]);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        if (!expiredRef.current) {
          expiredRef.current = true;
          onExpire();
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [deadline, durationMinutes, onExpire]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const isLow = secondsLeft <= 60;

  return (
    <div
      className={clsx(
        "flex items-center gap-2 rounded-button px-3.5 py-2 text-label-md font-medium tabular-nums",
        isLow ? "bg-error/10 text-error" : "bg-primary-light text-primary"
      )}
    >
      <Clock className="h-4 w-4" />
      {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
    </div>
  );
}
