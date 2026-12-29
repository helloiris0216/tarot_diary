"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type ClientUser = { email: string; displayName: string; role: "user" | "admin" };

type UserContextValue = {
  // undefined 代表還在查詢，null 代表未登入
  user: ClientUser | null | undefined;
  setUser: (user: ClientUser | null) => void;
};

const UserContext = createContext<UserContextValue>({ user: undefined, setUser: () => {} });

export const useUser = () => useContext(UserContext);

// 在瀏覽器端查詢登入狀態，讓首頁等頁面可以維持靜態產生。
export default function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>();

  useEffect(() => {
    let active = true;
    // 查詢期間若已登入或登出，以較新的狀態為準
    const settle = (next: ClientUser | null) =>
      active && setUser((current) => (current === undefined ? next : current));
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => settle(data.user ?? null))
      .catch(() => settle(null));
    return () => {
      active = false;
    };
  }, []);

  return <UserContext value={{ user, setUser }}>{children}</UserContext>;
}
