import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/user-session";
import AuthForm from "../auth-form";

export const metadata: Metadata = { title: "登入｜Tarot Space" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <section className="admin-login">
      <h1>登入</h1>
      <AuthForm mode="login" />
      <p className="auth-switch">還沒有帳號？<Link href="/register">註冊</Link></p>
    </section>
  );
}
