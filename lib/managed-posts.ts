import { requireAdmin, requireViewer } from "./auth";
import { connectDB } from "./mongodb";
import PostModel, { type PostDoc } from "@/models/Post";
// populate 作者時需要先註冊 User model
import "@/models/User";

export type ManagedPostSummary = Pick<
  PostDoc,
  "slug" | "title" | "category" | "status" | "updatedAt"
> & { author?: { _id: unknown; displayName?: string } | null };

// 以下讀取結果都包含草稿，所以每次都先確認登入狀態與身份。
async function findPosts(filter: { author?: string }): Promise<ManagedPostSummary[]> {
  await connectDB();
  return PostModel.find(filter)
    .select("slug title category status updatedAt author")
    .populate("author", "displayName")
    .sort({ createdAt: -1 })
    .lean<ManagedPostSummary[]>();
}

// 我的文章：只有自己寫的，管理者也一樣。
export async function getMyPosts(): Promise<ManagedPostSummary[]> {
  const viewer = await requireViewer();
  return findPosts({ author: viewer.id });
}

export async function getMyPost(slug: string): Promise<PostDoc | null> {
  const viewer = await requireViewer();
  await connectDB();
  return PostModel.findOne({ slug, author: viewer.id }).lean<PostDoc>();
}

// 後台：所有人的文章，只有管理者可以讀取。
export async function getAllPosts(): Promise<ManagedPostSummary[]> {
  await requireAdmin();
  return findPosts({});
}
