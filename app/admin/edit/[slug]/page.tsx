import { notFound } from "next/navigation";
import { getPostForEdit } from "@/lib/admin-posts";
import PostEditor from "../../post-editor";

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostForEdit(slug);
  if (!post) notFound();
  // 只傳純資料給 Client Component，不含 _id 與日期物件。
  return (
    <PostEditor
      key={post.slug}
      originalSlug={post.slug}
      initial={{
        title: post.title,
        category: post.category,
        excerpt: post.excerpt,
        image: post.image,
        imageAlt: post.imageAlt,
        prompt: post.prompt,
        status: post.status,
        sections: post.sections.map((section) => ({
          title: section.title,
          paragraphs: [...section.paragraphs],
        })),
      }}
    />
  );
}
