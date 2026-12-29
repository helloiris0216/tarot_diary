"use client";

import { useState, useTransition } from "react";
import { deletePost } from "./actions";

export default function DeletePostButton({ slug, title }: { slug: string; title: string }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm(`確定要刪除「${title}」嗎？刪除後無法復原。`)) return;
    setError("");
    startTransition(async () => {
      try {
        setError(await deletePost(slug));
      } catch {
        setError("連線失敗，請稍後再試。");
      }
    });
  }

  return (
    <>
      <button type="button" className="admin-button admin-button-danger" onClick={remove} disabled={pending} aria-label={`刪除：${title}`}>
        {pending ? "刪除中…" : "刪除"}
      </button>
      {error && <p className="admin-error" role="alert">{error}</p>}
    </>
  );
}
