import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "tarot_space_admin";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`缺少環境變數 ${name}，請在 .env.local 中設定`);
  return value;
}

// 先雜湊成固定長度再比較，避免從回應時間推測內容。
function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

// 簽章包含密碼，更換 ADMIN_PASSWORD 後舊的登入會自動失效。
function sign(expires: string): string {
  return createHmac("sha256", requireEnv("SESSION_SECRET"))
    .update(`${expires}:${requireEnv("ADMIN_PASSWORD")}`)
    .digest("hex");
}

export function isCorrectPassword(password: string): boolean {
  return safeEqual(password, requireEnv("ADMIN_PASSWORD"));
}

export async function createSession(): Promise<void> {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE_NAME, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
    path: "/",
  });
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [expires = "", signature = ""] = token.split(".");
  return safeEqual(signature, sign(expires)) && Number(expires) > Date.now();
}

// 管理頁面使用：未登入時導向登入頁。
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
