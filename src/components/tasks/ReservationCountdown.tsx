"use client";

import { useEffect, useState } from "react";
import { Clock, AlertTriangle } from "lucide-react";

function formatRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

export default function ReservationCountdown({
  expiresAtIso,
  serverNowIso,
  onExpire,
}: {
  expiresAtIso: string;
  serverNowIso: string;
  onExpire?: () => void;
}) {
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    const expiresMs = new Date(expiresAtIso).getTime();
    const serverMs = new Date(serverNowIso).getTime();
    return Math.max(0, expiresMs - serverMs);
  });

  useEffect(() => {
    const expiresMs = new Date(expiresAtIso).getTime();
    const serverMs = new Date(serverNowIso).getTime();
    // Positive if server is ahead of client; negative if behind
    const serverOffsetMs = serverMs - Date.now();

    const tick = () => {
      const estimatedServerNow = Date.now() + serverOffsetMs;
      const next = Math.max(0, expiresMs - estimatedServerNow);
      setRemainingMs(next);
      if (next === 0) {
        onExpire?.();
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAtIso, serverNowIso, onExpire]);

  const isExpired = remainingMs <= 0;
  const isUrgent = !isExpired && remainingMs <= 10 * 60 * 1000;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums ${
        isExpired
          ? "border-rose-500/40 bg-rose-950/50 text-rose-200"
          : isUrgent
            ? "border-amber-400/40 bg-amber-950/40 text-amber-200"
            : "border-purple-400/35 bg-purple-950/60 text-purple-100"
      }`}
    >
      {isExpired ? (
        <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
      ) : (
        <Clock className="h-3.5 w-3.5 text-purple-300" />
      )}
      <span>
        {isExpired ? "Expired" : `Time remaining: ${formatRemaining(remainingMs)}`}
      </span>
    </div>
  );
}