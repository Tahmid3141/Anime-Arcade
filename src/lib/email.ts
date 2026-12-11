import { Resend } from "resend";
import { requiredEnv } from "@/lib/env";
let resend: Resend | undefined;
export function getResend() {
  resend ??= new Resend(requiredEnv("RESEND_API_KEY"));
  return resend;
}
export function getEmailFrom() {
  return requiredEnv("CONTACT_FROM_EMAIL");
}
