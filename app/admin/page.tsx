import Link from "next/link";
import { getAllPosts } from "@/lib/admin-posts";
import { logout } from "./actions";

const dateFormat = new Intl.DateTimeFormat("zh-TW", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Taipei",
});

export default async function AdminPage() {
  const posts = await getAllPosts();
  return (
    <>
      <div className="admin-heading">
        <h1>文章管理</h1>
        <div className="admin-actions">
          <form action={logout}><button className="admin-button">登出</button></form>
          <Link className="admin-button admin-button-primary" href="/admin/new">新增文章</Link>
        </div>
      </div>
      {posts.length === 0 && <p>還沒有文章。</p>}
      <ul className="admin-list">
        {posts.map((post) => (
          <li key={post.slug}>
            <div>
              <span className={`admin-status admin-status-${post.status}`}>{post.status === "published" ? "已發布" : "草稿"}</span>
              <h2>{post.title || "未命名文章"}</h2>
              <p>{post.category || "未分類"}・更新於 {dateFormat.format(post.updatedAt)}</p>
            </div>
            <div className="admin-actions">
              {post.status === "published" && <Link className="admin-button" href={`/blog/${post.slug}`}>查看</Link>}
              <Link className="admin-button admin-button-primary" href={`/admin/edit/${post.slug}`} aria-label={`編輯：${post.title || "未命名文章"}`}>編輯</Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
