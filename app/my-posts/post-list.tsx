import Link from "next/link";
import type { ManagedPostSummary } from "@/lib/managed-posts";
import DeletePostButton from "./delete-post-button";

const dateFormat = new Intl.DateTimeFormat("zh-TW", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Taipei",
});

// 「我的文章」與「後台」共用的文章列表。
// 後台會傳入 adminId：顯示作者，且別人的文章只有刪除按鈕。
export default function PostList({
  posts,
  adminId,
}: {
  posts: ManagedPostSummary[];
  adminId?: string;
}) {
  if (posts.length === 0) return <p>還沒有文章。</p>;
  return (
    <ul className="admin-list">
      {posts.map((post) => (
        <li key={post.slug}>
          <div>
            <span className={`admin-status admin-status-${post.status}`}>{post.status === "published" ? "已發布" : "草稿"}</span>
            <h2>{post.title || "未命名文章"}</h2>
            <p>{post.category || "未分類"}・{adminId && `作者：${post.author?.displayName || "未指定"}・`}更新於 {dateFormat.format(post.updatedAt)}</p>
          </div>
          <div className="admin-actions">
            {post.status === "published" && <Link className="admin-button" href={`/blog/${post.slug}?from=${adminId ? "admin" : "my-posts"}`}>查看</Link>}
            <DeletePostButton slug={post.slug} title={post.title || "未命名文章"} />
            {(!adminId || String(post.author?._id) === adminId) && (
              <Link className="admin-button admin-button-primary" href={`/my-posts/edit/${post.slug}`} aria-label={`編輯：${post.title || "未命名文章"}`}>編輯</Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
