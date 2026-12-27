import { Clock } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Seconds still left. The server sends "seconds left", so a wrong clock on the phone does not matter. `at` = when that answer came. */
export function useSecondsLeft(seconds, at, onEnd) {
  const [now, setNow] = useState(Date.now());
  const end = (at || 0) + (seconds || 0) * 1000;
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  const cb = useRef(onEnd);
  cb.current = onEnd;
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const over = left === 0 && seconds != null; // null: the server gave no limit
  useEffect(() => {
    if (!over || !cb.current) return undefined;
    cb.current(); // time is up: ask the server what happened, until it says something new
    const t = setInterval(() => cb.current?.(), 3000);
    return () => clearInterval(t);
  }, [over]);
  return left;
}

export const clock = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);

export default function Countdown({ seconds, at, onEnd, className = "" }) {
  const left = useSecondsLeft(seconds, at, onEnd);
  if (seconds == null) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${left < 20 ? "text-red-600" : "text-amber-700"} ${className}`}>
      <Clock className="h-4 w-4" aria-hidden="true" /> {left ? clock(left) : "Time over"}
    </span>
  );
}
