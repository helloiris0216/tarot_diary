"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { postCategories } from "@/lib/post-categories";
import { postImages } from "@/lib/post-images";
import ImageModel from "@/models/Image";
import PostModel from "@/models/Post";

export type PostInput = {
  title: string;
  category: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  sections: { title: string; paragraphs: string[] }[];
  prompt: string;
  status: "draft" | "published";
};

export type SaveResult = { ok: true; slug: string } | { ok: false; error: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// 前端傳來的資料不可直接信任，只取出需要的欄位並確認內容。
function parseInput(raw: PostInput): PostInput | string {
  const input: PostInput = {
    title: text(raw?.title),
    category: text(raw?.category),
    excerpt: text(raw?.excerpt),
    image: text(raw?.image),
    imageAlt: text(raw?.imageAlt),
    prompt: text(raw?.prompt),
    status: raw?.status === "published" ? "published" : "draft",
    sections: (Array.isArray(raw?.sections) ? raw.sections : []).map((section) => ({
      title: text(section?.title),
      paragraphs: (Array.isArray(section?.paragraphs) ? section.paragraphs : [])
        .map(text)
        .filter(Boolean),
    })).filter((section) => section.title || section.paragraphs.length > 0),
  };
  if (input.category && !postCategories.includes(input.category)) return "請選擇分類。";
  // 草稿可以只寫一部分，發布時才要求完整。
  if (input.status === "draft") return input;
  if (!input.title) return "請填寫標題。";
  if (!input.category) return "請選擇分類。";
  if (!input.excerpt) return "請填寫摘要。";
  if (!input.imageAlt) return "請填寫圖片說明。";
  if (input.sections.length === 0) return "請填寫內文，至少需要一節。";
  for (const [index, section] of input.sections.entries()) {
    if (!section.title) return `請填寫第 ${index + 1} 節的小標。`;
    if (section.paragraphs.length === 0) return `請填寫第 ${index + 1} 節的內文。`;
  }
  return input;
}

async function imageExists(src: string): Promise<boolean> {
  if (postImages.some((image) => image.src === src)) return true;
  const id = src.match(/^\/uploads\/([0-9a-f-]{36})$/)?.[1];
  return Boolean(id && (await ImageModel.exists({ _id: id })));
}

// 自動產生文章網址，例如 20261228-k3f9xa
function createSlug(): string {
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei" })
    .format(new Date())
    .replaceAll("-", "");
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  const random = Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("");
  return `${date}-${random}`;
}

// originalSlug 為 null 時新增文章，否則更新該篇文章。
export async function savePost(
  originalSlug: string | null,
  raw: PostInput
): Promise<SaveResult> {
  const input = parseInput(raw);
  if (typeof input === "string") return { ok: false, error: input };

  try {
    const viewer = await getViewer();
    if (!viewer) {
      return { ok: false, error: "登入已過期。請先在新分頁重新登入，再回來儲存，內容才不會遺失。" };
    }
    await connectDB();
    if (!(await imageExists(input.image))) return { ok: false, error: "請選擇或上傳封面圖片。" };
    const slug = originalSlug === null ? createSlug() : String(originalSlug);
    if (originalSlug === null) {
      await PostModel.create({ ...input, slug, author: viewer.id });
    } else {
      const post = await PostModel.findOne({ slug, author: viewer.id });
      if (!post) return { ok: false, error: "找不到這篇文章，可能已被刪除，或你沒有編輯權限。" };
      post.set(input);
      await post.save();
    }
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/my-posts");
    revalidatePath("/admin");
    return { ok: true, slug };
  } catch (error) {
    console.error("儲存文章失敗", error);
    return { ok: false, error: "儲存失敗，請稍後再試。你的內容還留在畫面上。" };
  }
}

// 會員可以刪除自己的文章，管理者可以刪除任何人的文章。
// 成功時回傳空字串，失敗時回傳錯誤訊息。
export async function deletePost(rawSlug: string): Promise<string> {
  const slug = String(rawSlug);
  try {
    const viewer = await getViewer();
    if (!viewer) return "登入已過期，請重新登入後再試。";
    const filter = viewer.role === "admin" ? { slug } : { slug, author: viewer.id };
    const { deletedCount } = await PostModel.deleteOne(filter);
    if (deletedCount === 0) return "找不到這篇文章，可能已被刪除，或你沒有刪除權限。";
  } catch (error) {
    console.error("刪除文章失敗", error);
    return "刪除失敗，請稍後再試。";
  }
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/my-posts");
  revalidatePath("/admin");
  return "";
}
