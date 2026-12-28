import { cache } from "react";
import { connectDB } from "./mongodb";
import PostModel, { type PostDoc } from "@/models/Post";

export type PostSummary = Pick<
  PostDoc,
  "slug" | "title" | "category" | "excerpt" | "image" | "imageAlt"
>;

// 前台只讀取已發布的文章，草稿不會出現在列表或內頁。
export async function getPublishedPosts(): Promise<PostSummary[]> {
  await connectDB();
  return PostModel.find({ status: "published" })
    .select("slug title category excerpt image imageAlt")
    .sort({ createdAt: -1 })
    .lean<PostSummary[]>();
}

// 用 cache 包裝，讓 generateMetadata 與頁面在同一次請求中只查詢一次。
export const getPublishedPost = cache(
  async (slug: string): Promise<PostDoc | null> => {
    await connectDB();
    return PostModel.findOne({ slug, status: "published" }).lean<PostDoc>();
  }
);
