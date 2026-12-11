import { metric } from "@vercel/functions";

export type EventName = "showreel_play" | "project_play" | "project_modal_open" | "format_filter_click" | "tool_filter_click" | "inquiry_started" | "inquiry_submitted" | "rage_click" | "dead_click";

export function emitMetric(name: EventName | "admin_reply_sent" | "inquiry_submit_duration_ms", value = 1, attributes: Record<string, string> = {}) {
  // Vercel Custom Metrics are numeric and intentionally low-cardinality.
  metric(`anime_arcade.${name}`, value, attributes);
}
