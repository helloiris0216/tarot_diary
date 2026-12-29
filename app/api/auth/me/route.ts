import { MAX_NAME_LENGTH, parseDisplayName } from "@/lib/credentials";
import { connectDB } from "@/lib/mongodb";
import { createUserSession, getCurrentUser } from "@/lib/user-session";
import UserModel from "@/models/User";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// 供瀏覽器端查詢目前登入的會員，未登入時 user 為 null。
export async function GET() {
  const user = await getCurrentUser();
  return Response.json(
    { user: user && { email: user.email, displayName: user.displayName } },
    { headers: { "Cache-Control": "no-store" } }
  );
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
    const result = await UserModel.updateOne({ _id: user.id }, { displayName });
    if (result.matchedCount === 0) return fail("找不到這個帳號，請重新登入。", 404);
    // 名稱也存在 JWT 裡，需要重新簽發
    await createUserSession({ ...user, displayName });
    return Response.json({ user: { email: user.email, displayName } });
  } catch (error) {
    console.error("修改顯示名稱失敗", error);
    return fail("儲存失敗，請稍後再試。", 500);
  }
}
