"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  return (
    <form action={action} className="admin-form">
      <label>
        管理密碼
        <input type="password" name="password" autoComplete="current-password" required autoFocus />
      </label>
      <p className="admin-error" role="alert">{state.error}</p>
      <button className="admin-button admin-button-primary" disabled={pending}>
        {pending ? "登入中…" : "登入"}
      </button>
    </form>
  );
}
