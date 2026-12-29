import { getViewer } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import ImageModel from "@/models/Image";

const MAX_BYTES = 3 * 1024 * 1024;
const fail = (error: string, status: number) => Response.json({ error }, { status });

// 接收瀏覽器縮圖後的 JPEG
export async function POST(request: Request) {
  if (!(await getViewer())) return fail("登入已過期，請在新分頁重新登入後再上傳。", 401);
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return fail("圖片太大，請換一張。", 413);
  const data = Buffer.from(await request.arrayBuffer());
  if (data.length > MAX_BYTES) return fail("圖片太大，請換一張。", 413);
  // 檢查檔案開頭，確認真的是 JPEG
  if (data.subarray(0, 3).toString("hex") !== "ffd8ff") return fail("圖片格式不正確。", 400);
  try {
    await connectDB();
    const image = await ImageModel.create({ data });
    return Response.json({ src: `/uploads/${image._id}` }, { status: 201 });
  } catch (error) {
    console.error("上傳圖片失敗", error);
    return fail("上傳失敗，請稍後再試。", 500);
  }
}
