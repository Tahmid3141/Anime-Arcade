export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export function hasPublicContact() {
  return Boolean(process.env.PUBLIC_CONTACT_EMAIL || process.env.PUBLIC_WHATSAPP_HANDLE || process.env.PUBLIC_DISCORD_HANDLE);
}
