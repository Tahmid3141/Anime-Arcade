import { config } from "dotenv";
config({ path: ".env.local" });
config();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "Anime Arcade Admin";
  if (!email || !password || password.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in your shell or .env.local.");
  // Bootstrap is a one-time local operation; it must run with signup explicitly enabled.
  if (process.env.DISABLE_PUBLIC_SIGNUP !== "false") throw new Error("Temporarily set DISABLE_PUBLIC_SIGNUP=false for this command only, then restore true immediately.");
  const [{ auth }, { getDb }, { users }, { eq }] = await Promise.all([
    import("../src/lib/auth"), import("../src/db"), import("../src/db/schema"), import("drizzle-orm")
  ]);
  const result = await auth.api.signUpEmail({ body: { name, email, password } });
  if (!result.user) throw new Error("Better Auth did not create an account.");
  await getDb().update(users).set({ role: "admin" }).where(eq(users.email, email));
  console.info(`Admin account created for ${email}. Set DISABLE_PUBLIC_SIGNUP=true before deployment.`);
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });