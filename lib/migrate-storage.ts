// 讀取 localStorage；新名稱沒有資料時，把舊名稱的資料搬過來。
export function readMigratedItem(key: string, oldKey: string): string | null {
  const value = localStorage.getItem(key);
  if (value !== null) return value;
  const oldValue = localStorage.getItem(oldKey);
  if (oldValue === null) return null;
  try {
    // 寫入成功後才刪除舊資料
    localStorage.setItem(key, oldValue);
    localStorage.removeItem(oldKey);
  } catch {
    // 無法寫入時保留舊資料，下次再搬
  }
  return oldValue;
}
