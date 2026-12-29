export type Credentials = { email: string; password: string };

export const MAX_NAME_LENGTH = 24;

// 整理顯示名稱，空白或過長時回傳 null。
export function parseDisplayName(value: unknown): string | null {
  const name = typeof value === "string" ? value.trim() : "";
  return name && name.length <= MAX_NAME_LENGTH ? name : null;
}

// 從註冊或登入的 JSON 內容取出信箱與密碼，格式不符時回傳 null。
export function parseCredentials(body: { email?: unknown; password?: unknown } | null): Credentials | null {
  if (typeof body?.email !== "string" || typeof body?.password !== "string") return null;
  return { email: body.email.trim().toLowerCase(), password: body.password };
}

// 註冊時檢查，通過時回傳空字串。
export function validateCredentials({ email, password }: Credentials): string {
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "請輸入完整的信箱格式，例如 hello@example.com。";
  }
  if (password.length < 8) return "密碼至少需要 8 個字元。";
  // bcrypt 只會處理前 72 bytes，超過的部分會被忽略
  if (new TextEncoder().encode(password).length > 72) return "密碼太長，請縮短後再試一次。";
  return "";
}
