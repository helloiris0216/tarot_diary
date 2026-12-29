import { requireAdmin } from "@/lib/auth";
import { getAllPosts } from "@/lib/managed-posts";
import PostList from "../my-posts/post-list";

export default async function AdminPage() {
  const { id } = await requireAdmin();
  const posts = await getAllPosts();
  return (
    <>
      <div className="admin-heading"><h1>後台：全部文章</h1></div>
      <PostList posts={posts} adminId={id} />
    </>
  );
}
