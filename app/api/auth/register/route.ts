import { hash } from "bcryptjs";
import { MAX_NAME_LENGTH, parseCredentials, parseDisplayName, validateCredentials } from "@/lib/credentials";
import { connectDB } from "@/lib/mongodb";
import { createUserSession } from "@/lib/user-session";
import UserModel from "@/models/User";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const credentials = parseCredentials(body);
  if (!credentials) return fail("請填寫信箱與密碼。", 400);
  const displayName = parseDisplayName(body.displayName);
  if (!displayName) return fail(`請填寫顯示名稱，最多 ${MAX_NAME_LENGTH} 字。`, 400);
  const error = validateCredentials(credentials);
  if (error) return fail(error, 400);

  const { email, password } = credentials;
  try {
    await connectDB();
    // 等 email 唯一索引建立完成，避免同時註冊時重複
    await UserModel.init();
    const user = await UserModel.create({ email, displayName, passwordHash: await hash(password, 12) });
    await createUserSession({ id: user.id, email, displayName });
    return Response.json({ user: { email, displayName, role: user.role } }, { status: 201 });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return fail("這個信箱已經註冊過，請直接登入。", 409);
    console.error("註冊失敗", error);
    return fail("註冊失敗，請稍後再試。", 500);
  }
}
