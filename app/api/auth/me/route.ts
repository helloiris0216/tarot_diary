import { getViewer } from "@/lib/auth";
import { MAX_NAME_LENGTH, parseDisplayName } from "@/lib/credentials";
import { connectDB } from "@/lib/mongodb";
import { createUserSession, getCurrentUser } from "@/lib/user-session";
import UserModel from "@/models/User";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// 供瀏覽器端查詢目前登入的會員，未登入時 user 為 null。
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  const user = await getCurrentUser();
  if (!user) return Response.json({ user: null }, { headers });
  const { email, displayName } = user;
  try {
    const viewer = await getViewer();
    // 帳號已被刪除時視為未登入
    return Response.json({ user: viewer && { email, displayName, role: viewer.role } }, { headers });
  } catch (error) {
    // 資料庫暫時無法連線時仍顯示登入中，只是不顯示後台入口
    console.error("讀取身份失敗", error);
    return Response.json({ user: { email, displayName, role: "user" } }, { headers });
  }
}

// 修改顯示名稱
export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("登入已過期，請重新登入。", 401);
  const body = await request.json().catch(() => null);
  const displayName = parseDisplayName(body?.displayName);
  if (!displayName) return fail(`請填寫稱呼，最多 ${MAX_NAME_LENGTH} 字。`, 400);
  try {
    await connectDB();
    const updated = await UserModel.findByIdAndUpdate(user.id, { displayName }, { returnDocument: "after" });
    if (!updated) return fail("找不到這個帳號，請重新登入。", 404);
    // 名稱也存在 JWT 裡，需要重新簽發
    await createUserSession({ ...user, displayName });
    return Response.json({ user: { email: user.email, displayName, role: updated.role } });
  } catch (error) {
    console.error("修改顯示名稱失敗", error);
    return fail("儲存失敗，請稍後再試。", 500);
  }
}
