import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// 一般會員的登入狀態，與 lib/auth.ts 的文章管理登入互相獨立。
const COOKIE_NAME = "tarot_space_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

export type SessionUser = { id: string; email: string; displayName: string };

function getKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("缺少環境變數 SESSION_SECRET，請在 .env.local 中設定");
  return new TextEncoder().encode(secret);
}

export async function createUserSession(user: SessionUser): Promise<void> {
  const token = await new SignJWT({ email: user.email, displayName: user.displayName })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(getKey());
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
    path: "/",
  });
}

export async function deleteUserSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const key = getKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.email !== "string") return null;
    // 加入顯示名稱之前簽發的 token 沒有這個欄位
    const displayName = typeof payload.displayName === "string" ? payload.displayName : "";
    return { id: payload.sub, email: payload.email, displayName };
  } catch {
    // 過期或被竄改的 token 一律視為未登入
    return null;
  }
}
