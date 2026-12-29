import mongoose from "mongoose";

// 開發模式下每次熱更新都會重新載入模組，
// 把連線存在 globalThis 才不會重複建立連線。
const globalForMongoose = globalThis as typeof globalThis & {
  _mongoosePromise?: Promise<typeof mongoose>;
};

// 在 API route 中使用 model 之前，先 await connectDB()。
export async function connectDB(): Promise<typeof mongoose> {
  if (!globalForMongoose._mongoosePromise) {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DB_NAME;
    if (!uri) {
      throw new Error("缺少環境變數 MONGODB_URI，請在 .env.local 中設定");
    }
    if (!dbName) {
      throw new Error("缺少環境變數 MONGODB_DB_NAME，請在 .env.local 中設定");
    }
    globalForMongoose._mongoosePromise = mongoose
      .connect(uri, { dbName })
      .catch((error) => {
        // 連線失敗時清掉快取，讓下一次請求可以重試。
        globalForMongoose._mongoosePromise = undefined;
        throw error;
      });
  }
  return globalForMongoose._mongoosePromise;
}
