import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin";
import { AdminLoginForm } from "@/components/admin-login-form";

export const dynamic = "force-dynamic";
export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");
  return <main className="admin-shell"><div className="container"><AdminLoginForm /></div></main>;
}