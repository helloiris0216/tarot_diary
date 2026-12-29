import { requireViewer } from "@/lib/auth";
import PostEditor from "../post-editor";

export default async function NewPostPage() {
  await requireViewer();
  return <PostEditor originalSlug={null} />;
}
