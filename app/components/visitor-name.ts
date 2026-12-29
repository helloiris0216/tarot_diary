import { MAX_NAME_LENGTH } from "@/lib/credentials";
import { readMigratedItem } from "@/lib/migrate-storage";

export const VISITOR_NAME_KEY = "tarot-space-visitor-name";
const OLD_VISITOR_NAME_KEY = "iris-visitor-name";

const WELCOMED_KEY = "tarot-space-welcomed";

// 歡迎視窗每個瀏覽器只主動出現一次，之後由使用者自己打開。
export function hasBeenWelcomed(): boolean {
  try {
    return localStorage.getItem(WELCOMED_KEY) !== null;
  } catch {
    return false;
  }
}

export function markWelcomed(): void {
  try {
    localStorage.setItem(WELCOMED_KEY, "1");
  } catch {
    // 無法儲存時，下次進站會再出現一次
  }
}

// 未登入訪客的稱呼只存在瀏覽器。無法使用 localStorage 時回傳空字串。
export function readVisitorName(): string {
  try {
    return readMigratedItem(VISITOR_NAME_KEY, OLD_VISITOR_NAME_KEY)?.trim().slice(0, MAX_NAME_LENGTH) ?? "";
  } catch {
    return "";
  }
}
