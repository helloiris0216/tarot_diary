import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    displayName: { type: String, required: true, trim: true, maxlength: 24 },
    // 只存 bcrypt 雜湊，不存原始密碼。查詢時預設不帶出，需要時用 select("+passwordHash")。
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema>;

// 熱更新時沿用已註冊的 model，避免 OverwriteModelError。
const UserModel =
  (mongoose.models.User as Model<UserDoc>) ||
  mongoose.model<UserDoc>("User", userSchema);

export default UserModel;
