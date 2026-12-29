"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_NAME_LENGTH } from "@/lib/credentials";
import { useUser } from "./user-provider";
import { hasBeenWelcomed, markWelcomed, readVisitorName, VISITOR_NAME_KEY } from "./visitor-name";

export default function VisitorWelcome() {
  const pathname = usePathname();
  const { user, setUser } = useUser();
  const [guestName, setGuestName] = useState("");
  const name = user ? user.displayName : guestName;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [storageNotice, setStorageNotice] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const prompted = useRef(false);
  const wasMember = useRef(false);
  const previousOverflow = useRef<string | null>(null);

  function showPrompt() {
    if (!dialogRef.current || dialogRef.current.open) return;
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current.showModal();
    inputRef.current?.focus();
  }

  useEffect(() => {
    // 等登入狀態確定後才決定是否詢問，會員直接使用帳號的顯示名稱。
    if (user === undefined) return;
    const frame = requestAnimationFrame(() => {
      const savedName = readVisitorName();
      if (savedName) setGuestName(savedName);
      if (user) wasMember.current = true;
      // 註冊與登入頁不打斷填寫，剛登出時也不詢問。
      const skip = pathname === "/login" || pathname === "/register" || (!user && wasMember.current);
      if (!skip && !prompted.current && !hasBeenWelcomed() && !(user ? user.displayName : savedName)) {
        prompted.current = true;
        showPrompt();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [user, pathname]);

  useEffect(() => () => {
    if (previousOverflow.current !== null) document.body.style.overflow = previousOverflow.current;
  }, []);

  function handleClose() {
    markWelcomed();
    if (previousOverflow.current !== null) {
      document.body.style.overflow = previousOverflow.current;
      previousOverflow.current = null;
    }
    editRef.current?.focus();
  }

  function saveGuestName(nextName: string) {
    setGuestName(nextName);
    try {
      localStorage.setItem(VISITOR_NAME_KEY, nextName);
      setStorageNotice("");
    } catch {
      setStorageNotice("稱呼僅在本次瀏覽保留。");
    }
  }

  const typedName = () => inputRef.current?.value.trim().slice(0, MAX_NAME_LENGTH) ?? "";

  // 前往註冊前先保留已輸入的稱呼，註冊頁會自動帶入。
  function goToRegister() {
    const nextName = typedName();
    if (nextName) saveGuestName(nextName);
    dialogRef.current?.close();
  }

  async function submitName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = typedName();
    setError("");
    // 稱呼可以不填，直接開始，原本的稱呼維持不變
    if (!nextName) {
      dialogRef.current?.close();
      return;
    }
    if (user) {
      setSaving(true);
      try {
        const response = await fetch("/api/auth/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayName: nextName }),
        });
        const data = await response.json().catch(() => null);
        if (response.ok && data?.user) {
          setUser(data.user);
          dialogRef.current?.close();
        } else {
          setError(data?.error ?? "儲存失敗，請稍後再試。");
        }
      } catch {
        setError("無法連線，請檢查網路後再試一次。");
      }
      setSaving(false);
      return;
    }
    saveGuestName(nextName);
    dialogRef.current?.close();
  }

  return (
    <>
      <div className="visitor-bar">
        <div className="shell visitor-bar-inner">
          <p role="status"><span aria-hidden="true">✧</span> {name ? <>歡迎，<strong>{name}</strong>。留一點溫柔的時間給自己。</> : "歡迎來到 Tarot Space，今天也好好陪伴自己。"}</p>
          <button ref={editRef} type="button" onClick={() => {
            setError("");
            if (inputRef.current) inputRef.current.value = name;
            showPrompt();
          }}>{name ? "修改稱呼" : "告訴我你的稱呼"}</button>
          {!user && storageNotice && <small className="visitor-storage-note">{storageNotice}</small>}
        </div>
      </div>
      <dialog ref={dialogRef} className="visitor-modal" aria-labelledby="visitor-title" aria-describedby="visitor-description" onClose={handleClose}>
        <button type="button" className="lottery-close" aria-label="關閉歡迎視窗" onClick={() => dialogRef.current?.close()}>×</button>
        <p className="eyebrow">A WARM WELCOME</p>
        <span className="visitor-symbol" aria-hidden="true">✧</span>
        <h2 id="visitor-title">在故事開始之前，<br />可以怎麼稱呼你？</h2>
        <p id="visitor-description">一個名字，或你喜歡的暱稱。<br />讓這裡成為專屬於你的小小角落。</p>
        <form onSubmit={submitName}>
          <label htmlFor="visitor-name">你的稱呼（可不填）</label>
          <input ref={inputRef} id="visitor-name" name="nickname" type="text" autoComplete="nickname" maxLength={MAX_NAME_LENGTH} placeholder="例如：Iris、小月亮" aria-invalid={Boolean(error)} aria-describedby={error ? "visitor-error visitor-privacy" : "visitor-privacy"} onInput={() => setError("")} />
          <p id="visitor-error" className="visitor-error" role="alert">{error}</p>
          <button className="button visitor-submit" type="submit" disabled={saving}>{saving ? "儲存中…" : "開始我的塔羅日記"} <span aria-hidden="true">↗</span></button>
        </form>
        <p id="visitor-privacy" className="visitor-privacy">最多 {MAX_NAME_LENGTH} 字。{user ? "稱呼會保存在你的帳號" : "稱呼只保存在此瀏覽器"}，隨時可以修改。</p>
        {!user && (
          <div className="visitor-account">
            <p>想在其他裝置也使用同一個稱呼？</p>
            <div>
              <Link href="/register" onClick={goToRegister}>註冊</Link>
              <Link href="/login" onClick={() => dialogRef.current?.close()}>登入</Link>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
