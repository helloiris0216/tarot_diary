import { randomUUID } from "node:crypto";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

// 上傳的封面圖片。上傳前已在瀏覽器縮小，遠低於 MongoDB 單筆 16MB 的上限。
const imageSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export type ImageDoc = InferSchemaType<typeof imageSchema>;

// 熱更新時沿用已註冊的 model，避免 OverwriteModelError。
const ImageModel =
  (mongoose.models.Image as Model<ImageDoc>) ||
  mongoose.model<ImageDoc>("Image", imageSchema);

export default ImageModel;
