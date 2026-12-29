import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getViewer, isAuthor } from "@/lib/auth";
import { getPublishedPost } from "@/lib/posts";

// 每次請求都讀取資料庫，文章更新後立即生效
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  return { title: `${post.title}｜Tarot Space`, description: post.excerpt };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  const canEdit = isAuthor(await getViewer(), post);
  return (
    <article className="article-shell">
      <Link className="article-back" href="/blog">← 返回文章列表</Link>
      {canEdit && <Link className="article-back article-edit" href={`/my-posts/edit/${post.slug}`}>編輯這篇文章</Link>}
      <header className="article-heading">
        <p className="eyebrow">TAROT SPACE / {post.category}</p>
        <h1>{post.title}</h1>
        <p>{post.excerpt}</p>
      </header>
      <div className="article-cover"><Image src={post.image} alt={post.imageAlt} fill priority sizes="(max-width: 900px) 90vw, 820px" /></div>
      <div className="article-body">
        {post.sections.map((section, index) => <section key={index}><h2>{section.title}</h2>{section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</section>)}
        {post.prompt && <aside className="article-prompt"><p className="eyebrow">留給你的書寫練習</p><p>{post.prompt}</p></aside>}
        <Link className="article-back" href="/blog">← 繼續閱讀其他文章</Link>
      </div>
    </article>
  );
}
