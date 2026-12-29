import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { connectDB } from "./mongodb";
import { getCurrentUser } from "./user-session";
import UserModel, { type UserRole } from "@/models/User";

export type Viewer = { id: string; role: UserRole };

// 目前登入的會員與身份。身份每次都從資料庫讀取，不放進 JWT，
// 這樣調整身份或刪除帳號後會立即生效。
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const session = await getCurrentUser();
  if (!session) return null;
  await connectDB();
  const user = await UserModel.findById(session.id).select("role").lean<{ role?: UserRole }>();
  if (!user) return null;
  // 加入身份之前註冊的帳號沒有 role，視為一般會員
  return { id: session.id, role: user.role ?? "user" };
});

// 需要登入的頁面使用：未登入時導向登入頁。
export async function requireViewer(): Promise<Viewer> {
  return (await getViewer()) ?? redirect("/login");
}

// 後台使用：未登入時導向登入頁，不是管理者則顯示找不到頁面。
export async function requireAdmin(): Promise<Viewer> {
  const viewer = await requireViewer();
  if (viewer.role !== "admin") notFound();
  return viewer;
}

// 只有作者可以編輯文章，管理者對別人的文章只能刪除。
export function isAuthor(viewer: Viewer | null, post: { author?: unknown }): boolean {
  return viewer !== null && post.author != null && String(post.author) === viewer.id;
}
