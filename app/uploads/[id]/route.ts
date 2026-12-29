import { connectDB } from "@/lib/mongodb";
import ImageModel from "@/models/Image";

// 公開讀取上傳的圖片。圖片上傳後不會變更，可以長期快取。
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const image = await ImageModel.findById(id);
  if (!image) return new Response("找不到圖片", { status: 404 });
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
