"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import NavLink from "./nav-link";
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
  if (user === null) return <NavLink className="user-menu" href="/login">登入</NavLink>;
  return (
    <span className="user-menu">
      <NavLink href="/my-posts">我的文章</NavLink>
      {user.role === "admin" && <NavLink href="/admin">後台</NavLink>}
      <button type="button" onClick={logout}>{error ? "登出失敗，再試一次" : "登出"}</button>
    </span>
  );
}
