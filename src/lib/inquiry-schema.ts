import { z } from "zod";

export const inquiryInputSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  clientEmail: z.email().max(254),
  contactHandle: z.string().trim().max(120).optional().or(z.literal("")),
  projectType: z.enum(["shorts_pack", "long_form_youtube", "amv_edit", "commercial_reel", "retainer"]),
  budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
  turnaroundNeeds: z.string().trim().max(120).optional().or(z.literal("")),
  referenceUrl: z.union([z.url(), z.literal("")]).optional(),
  brief: z.string().trim().min(20).max(4000),
  visitorId: z.string().uuid(),
  utmSource: z.string().trim().max(120).optional().or(z.literal(""))
});
