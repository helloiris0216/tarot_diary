import Link from "next/link";
import { getMyPosts } from "@/lib/managed-posts";
import PostList from "./post-list";

export default async function MyPostsPage() {
  const posts = await getMyPosts();
  return (
    <>
      <div className="admin-heading">
        <h1>我的文章</h1>
        <Link className="admin-button admin-button-primary" href="/my-posts/new">新增文章</Link>
      </div>
      <PostList posts={posts} />
    </>
  );
}
