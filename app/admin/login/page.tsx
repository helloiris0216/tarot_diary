import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import LoginForm from "./login-form";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <section className="admin-login">
      <h1>文章管理</h1>
      <p>請輸入管理密碼。</p>
      <LoginForm />
    </section>
  );
}
