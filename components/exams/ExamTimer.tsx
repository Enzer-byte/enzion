"use client";

import { useEffect, useState, useRef } from "react";
import { Clock } from "lucide-react";
import { clsx } from "clsx";

export function ExamTimer({
  durationMinutes,
  onExpire,
}: {
  durationMinutes: number;
  onExpire: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const expiredRef = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!expiredRef.current) {
            expiredRef.current = true;
            onExpire();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onExpire]);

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
