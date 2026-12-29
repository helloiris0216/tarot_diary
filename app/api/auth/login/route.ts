import { compare, hash } from "bcryptjs";
import { parseCredentials } from "@/lib/credentials";
import { connectDB } from "@/lib/mongodb";
import { createUserSession } from "@/lib/user-session";
import UserModel from "@/models/User";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// 找不到帳號時也做一次比對，避免從回應時間推測信箱是否註冊過。
const dummyHash = hash("no-such-user", 12);

export async function POST(request: Request) {
  const credentials = parseCredentials(await request.json().catch(() => null));
  if (!credentials) return fail("請填寫信箱與密碼。", 400);

  const { email, password } = credentials;
  try {
    await connectDB();
    const user = await UserModel.findOne({ email }).select("+passwordHash");
    const matches = await compare(password, user?.passwordHash ?? (await dummyHash));
    if (!user || !matches) return fail("信箱或密碼不正確，請再試一次。", 401);
    // 加入顯示名稱之前註冊的帳號沒有這個欄位
    const displayName = user.displayName ?? "";
    await createUserSession({ id: user.id, email, displayName });
    return Response.json({ user: { email, displayName, role: user.role } });
  } catch (error) {
    console.error("登入失敗", error);
    return fail("登入失敗，請稍後再試。", 500);
  }
}
