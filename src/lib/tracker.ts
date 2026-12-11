"use client";

type EventName =
  | "showreel_play" | "project_play" | "project_modal_open" | "format_filter_click"
  | "tool_filter_click" | "inquiry_started" | "inquiry_submitted" | "rage_click" | "dead_click";

type AnalyticsEvent = {
  eventName: EventName;
  visitorId: string;
  sessionId: string;
  pagePath: string;
  deviceType: string;
  referrerChannel: string;
  utmSource: string;
  projectId?: string;
  properties: Record<string, unknown>;
};

let visitorId = "";
let sessionId = "";
let queue: AnalyticsEvent[] = [];
let flushTimer: number | undefined;

export function getVisitorId() {
  if (typeof window === "undefined") return "";
  if (visitorId) return visitorId;
  try {
    visitorId = localStorage.getItem("aa-visitor") || crypto.randomUUID();
    localStorage.setItem("aa-visitor", visitorId);
  } catch { visitorId = crypto.randomUUID(); }
  return visitorId;
}

function getIds() {
  if (typeof window === "undefined") return { visitorId: "", sessionId: "" };
  const visitor = getVisitorId();
  try {
    sessionId ||= sessionStorage.getItem("aa-session") || crypto.randomUUID();
    sessionStorage.setItem("aa-session", sessionId);
  } catch { sessionId ||= crypto.randomUUID(); }
  return { visitorId: visitor, sessionId };
}

export function track(eventName: EventName, properties: Record<string, unknown> = {}) {
  const ids = getIds();
  if (!ids.visitorId || !ids.sessionId) return;
  const projectId = typeof properties.projectId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(properties.projectId)
    ? properties.projectId : undefined;
  queue.push({
    eventName,
    ...ids,
    projectId,
    properties,
    pagePath: window.location.pathname,
    deviceType: window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
    referrerChannel: safeReferrerChannel(),
    utmSource: new URLSearchParams(window.location.search).get("utm_source") ?? ""
  });
  if (queue.length >= 10) flushEvents();
  else if (flushTimer === undefined) flushTimer = window.setTimeout(flushEvents, 900);
}

function flushEvents() {
  if (flushTimer !== undefined) {
    window.clearTimeout(flushTimer);
    flushTimer = undefined;
  }
  if (!queue.length || typeof navigator === "undefined") return;
  const events = queue.splice(0, 50);
  const body = JSON.stringify(events);
  const blob = new Blob([body], { type: "application/json" });
  if (!navigator.sendBeacon("/api/analytics/events", blob)) {
    void fetch("/api/analytics/events", {
      method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true
    }).catch(() => {
      queue = [...events, ...queue].slice(-100);
      if (flushTimer === undefined) flushTimer = window.setTimeout(flushEvents, 2_000);
    });
  }
  if (queue.length && flushTimer === undefined) flushTimer = window.setTimeout(flushEvents, 900);
}

export function setupInteractionDiagnostics() {
  if (typeof document === "undefined") return () => undefined;
  let recentTarget: Element | null = null;
  let recentCount = 0;
  let recentAt = 0;
  const onClick = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target.closest("button,a,[role='button']") : null;
    if (!(target instanceof HTMLElement)) return;
    const now = Date.now();
    if (target === recentTarget && now - recentAt <= 900) recentCount += 1;
    else { recentTarget = target; recentCount = 1; }
    recentAt = now;
    if (recentCount === 4) track("rage_click", { tag: target.tagName.toLowerCase(), role: target.getAttribute("role") ?? "" });
    const href = target instanceof HTMLAnchorElement ? target.getAttribute("href") : null;
    const isDead = (target instanceof HTMLAnchorElement && (!href || href === "#")) ||
      (target instanceof HTMLButtonElement && target.disabled) || target.getAttribute("aria-disabled") === "true";
    if (isDead) track("dead_click", { tag: target.tagName.toLowerCase(), role: target.getAttribute("role") ?? "" });
  };
  const onPageHide = () => flushEvents();
  document.addEventListener("click", onClick, true);
  window.addEventListener("pagehide", onPageHide);
  return () => {
    document.removeEventListener("click", onClick, true);
    window.removeEventListener("pagehide", onPageHide);
    flushEvents();
  };
}

function safeReferrerChannel() {
  if (!document.referrer) return "direct";
  try { return new URL(document.referrer).hostname; } catch { return "unknown"; }
}
