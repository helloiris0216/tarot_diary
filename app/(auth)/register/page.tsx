import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/user-session";
import AuthForm from "../auth-form";

export const metadata: Metadata = { title: "註冊｜Tarot Space" };

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <section className="admin-login">
      <h1>註冊</h1>
      <AuthForm mode="register" />
      <p className="auth-switch">已經有帳號？<Link href="/login">登入</Link></p>
    </section>
  );
}
