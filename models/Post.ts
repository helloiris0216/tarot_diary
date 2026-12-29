import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const sectionSchema = new Schema(
  {
    title: { type: String, trim: true, default: "" },
    paragraphs: [{ type: String, required: true, trim: true }],
  },
  { _id: false }
);

const postSchema = new Schema(
  {
    // 文章網址，建立後不可變更，避免舊連結失效
    slug: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug 只能使用小寫英數字與連字號"],
    },
    // 建立文章的會員，建立後不可變更。加入會員功能前的文章沒有作者，只有管理者可以刪除。
    author: { type: Schema.Types.ObjectId, ref: "User", immutable: true, index: true },
    // 以下內容在草稿時可以留空，發布時才檢查（見下方 pre validate）
    title: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "" },
    excerpt: { type: String, trim: true, default: "" },
    image: { type: String, trim: true, default: "" },
    // 選填，發布時也可以留空
    imageAlt: { type: String, trim: true, default: "" },
    sections: [sectionSchema],
    // 文末的書寫練習
    prompt: { type: String, trim: true, default: "" },
    // 新文章預設為草稿，只有 published 的文章才會公開顯示
    status: {
      type: String,
      enum: ["draft", "published"],
      required: true,
      default: "draft",
    },
  },
  { timestamps: true }
);

// 發布的文章必須內容完整
postSchema.pre("validate", function () {
  if (this.status !== "published") return;
  for (const field of ["title", "category", "excerpt", "image"] as const) {
    if (!this[field]) this.invalidate(field, `發布前必須填寫 ${field}`);
  }
  if (
    this.sections.length === 0 ||
    this.sections.some((section) => !section.title || section.paragraphs.length === 0)
  ) {
    this.invalidate("sections", "發布前每個小節都必須有小標與內文");
  }
});

export type PostDoc = InferSchemaType<typeof postSchema>;

// 熱更新時沿用已註冊的 model，避免 OverwriteModelError。
const PostModel =
  (mongoose.models.Post as Model<PostDoc>) ||
  mongoose.model<PostDoc>("Post", postSchema);

export default PostModel;
