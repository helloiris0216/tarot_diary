"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUser } from "./user-provider";

export default function UserMenu() {
  const router = useRouter();
  const { user, setUser } = useUser();
  const [error, setError] = useState(false);

  async function logout() {
    setError(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("logout failed");
      setUser(null);
      router.refresh();
    } catch {
      setError(true);
    }
  }

  if (user === undefined) return <span className="user-menu" aria-hidden="true" />;
  if (user === null) return <Link className="user-menu" href="/login">登入</Link>;
  return (
    <span className="user-menu">
      <Link href="/my-posts">我的文章</Link>
      {user.role === "admin" && <Link href="/admin">後台</Link>}
      <button type="button" onClick={logout}>{error ? "登出失敗，再試一次" : "登出"}</button>
    </span>
  );
}
