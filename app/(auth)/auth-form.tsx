"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_NAME_LENGTH } from "@/lib/credentials";
import { useUser } from "../components/user-provider";
import { readVisitorName } from "../components/visitor-name";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { setUser } = useUser();
  const nameRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";
  const label = isRegister ? "註冊" : "登入";

  // 訪客已經填過稱呼時直接帶入，不用再打一次
  useEffect(() => {
    if (nameRef.current && !nameRef.current.value) nameRef.current.value = readVisitorName();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data?.user) {
        setUser(data.user);
        router.replace("/");
        router.refresh();
        return;
      }
      setError(data?.error ?? `${label}失敗，請稍後再試。`);
    } catch {
      setError("無法連線，請檢查網路後再試一次。");
    }
    setPending(false);
  }

  return (
    <form method="post" onSubmit={submit} className="admin-form">
      {isRegister && (
        <label>
          顯示名稱
          <input ref={nameRef} type="text" name="displayName" autoComplete="nickname" maxLength={MAX_NAME_LENGTH} required />
          <small>最多 {MAX_NAME_LENGTH} 字，之後可以修改。</small>
        </label>
      )}
      <label>
        電子信箱
        <input type="email" name="email" autoComplete="email" maxLength={254} required />
      </label>
      <label>
        密碼
        <input
          type="password"
          name="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={isRegister ? 8 : undefined}
          required
        />
        {isRegister && <small>至少 8 個字元。</small>}
      </label>
      <p className="admin-error" role="alert">{error}</p>
      <button className="admin-button admin-button-primary" disabled={pending}>
        {pending ? `${label}中…` : label}
      </button>
    </form>
  );
}
