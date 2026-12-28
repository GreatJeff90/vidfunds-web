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
      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums ${
        isExpired
          ? "border-rose-800 bg-rose-950/60 text-rose-200"
          : isUrgent
            ? "border-rose-800/70 bg-zinc-900 text-rose-300"
            : "border-zinc-700 bg-zinc-900 text-zinc-200"
      }`}
    >
      {isExpired ? (
        <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
      ) : (
        <Clock className="h-3.5 w-3.5 text-zinc-400" />
      )}
      <span>
        {isExpired
          ? "Expired"
          : `Time remaining: ${formatRemaining(remainingMs)}`}
      </span>
    </div>
  );
}