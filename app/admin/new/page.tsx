import { requireAdmin } from "@/lib/auth";
import PostEditor from "../post-editor";

export default async function NewPostPage() {
  await requireAdmin();
  return <PostEditor originalSlug={null} />;
}
