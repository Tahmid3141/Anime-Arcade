"use client";

import { useEffect } from "react";
import { getVisitorId, setupInteractionDiagnostics } from "@/lib/tracker";

/** Keeps the Redis live-presence set current while the public portfolio is visible. */
export function PresenceTracker() {
  useEffect(() => {
    const stopDiagnostics = setupInteractionDiagnostics();
    const visitorId = getVisitorId();
    if (!visitorId) return stopDiagnostics;
    const ping = () => {
      if (document.visibilityState !== "visible") return;
      void fetch("/api/analytics/presence", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ visitorId }),
        keepalive: true
      }).catch(() => undefined);
    };
    ping();
    const interval = window.setInterval(ping, 30_000);
    document.addEventListener("visibilitychange", ping);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", ping);
      stopDiagnostics();
    };
  }, []);
  return null;
}
