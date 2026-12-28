import { connectDB } from "./mongodb";
import { requireAdmin } from "./auth";
import PostModel, { type PostDoc } from "@/models/Post";

export type AdminPostSummary = Pick<
  PostDoc,
  "slug" | "title" | "category" | "status" | "updatedAt"
>;

// 後台讀取包含草稿，所以每次都先確認登入狀態。
export async function getAllPosts(): Promise<AdminPostSummary[]> {
  await requireAdmin();
  await connectDB();
  return PostModel.find()
    .select("slug title category status updatedAt")
    .sort({ createdAt: -1 })
    .lean<AdminPostSummary[]>();
}

export async function getPostForEdit(slug: string): Promise<PostDoc | null> {
  await requireAdmin();
  await connectDB();
  return PostModel.findOne({ slug }).lean<PostDoc>();
}
