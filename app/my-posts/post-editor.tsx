"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { postCategories } from "@/lib/post-categories";
import { postImages } from "@/lib/post-images";
import { resizeImage } from "@/lib/resize-image";
import { savePost, type PostInput } from "./actions";

type Status = PostInput["status"];
type EditorSection = { id: string; title: string; body: string };
type Fields = Omit<PostInput, "sections" | "status">;

const emptyFields: Fields = {
  title: "",
  category: "",
  excerpt: "",
  image: postImages[0].src,
  imageAlt: "",
  prompt: "",
};

export default function PostEditor({
  originalSlug,
  initial,
}: {
  originalSlug: string | null;
  initial?: PostInput;
}) {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>(() => {
    if (!initial) return emptyFields;
    const { title, category, excerpt, image, imageAlt, prompt } = initial;
    return { title, category, excerpt, image, imageAlt, prompt };
  });
  const [sections, setSections] = useState<EditorSection[]>(() =>
    initial?.sections.length
      ? initial.sections.map((section, index) => ({
          id: `initial-${index}`,
          title: section.title,
          body: section.paragraphs.join("\n\n"),
        }))
      : [{ id: "initial-0", title: "", body: "" }]
  );
  const [status, setStatus] = useState<Status>(initial?.status ?? "draft");
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();

  // 有未儲存的內容時，關閉或重新整理分頁前先提醒。
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function changed() {
    setDirty(true);
    setMessage(null);
  }
  function setField(name: keyof Fields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    changed();
  }
  function setSection(id: string, patch: Partial<EditorSection>) {
    setSections((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    changed();
  }
  function moveSection(index: number, offset: number) {
    setSections((current) => {
      const next = [...current];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });
    changed();
  }
  function removeSection(section: EditorSection) {
    if ((section.title || section.body) && !window.confirm("確定要刪除這一節嗎？")) return;
    setSections((current) => current.filter((item) => item.id !== section.id));
    changed();
  }

  async function upload(file: File) {
    setUploading(true);
    setMessage(null);
    try {
      const body = await resizeImage(file).catch(() => null);
      if (!body) {
        setMessage({ error: true, text: "無法讀取這張圖片，請改用 JPG、PNG 或 WebP。" });
        return;
      }
      const response = await fetch("/my-posts/images", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body });
      const result: { src?: string; error?: string } = await response.json();
      if (!response.ok || !result.src) {
        setMessage({ error: true, text: result.error ?? "上傳失敗，請稍後再試。" });
        return;
      }
      setField("image", result.src);
    } catch {
      setMessage({ error: true, text: "上傳失敗，請稍後再試。" });
    } finally {
      setUploading(false);
    }
  }

  // 有未儲存的內容時，先確認才離開。
  const confirmLeave = () => !dirty || window.confirm("確定要取消這次的更動嗎？尚未儲存的內容會遺失。");

  function save(nextStatus: Status) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await savePost(originalSlug, {
          ...fields,
          status: nextStatus,
          sections: sections.map(({ title, body }) => ({ title, paragraphs: body.split(/\n+/) })),
        });
        if (!result.ok) {
          setMessage({ error: true, text: result.error });
          return;
        }
        setDirty(false);
        setStatus(nextStatus);
        if (nextStatus === "published") {
          router.push(`/blog/${result.slug}?from=my-posts`);
          return;
        }
        setMessage({ error: false, text: "已存成草稿，網站上不會顯示。" });
        if (originalSlug === null) router.replace(`/my-posts/edit/${result.slug}`);
      } catch {
        setMessage({ error: true, text: "連線失敗，請稍後再試。你的內容還留在畫面上。" });
      }
    });
  }

  return (
    <>
      <div className="admin-heading">
        <div>
          <Link className="article-back" href="/my-posts" onNavigate={(event) => { if (!confirmLeave()) event.preventDefault(); }}>← 返回我的文章</Link>
          <h1>{originalSlug === null ? "新增文章" : "編輯文章"}</h1>
        </div>
        <span className={`admin-status admin-status-${status}`}>{status === "published" ? "已發布" : "草稿"}</span>
      </div>
      <form className="admin-form" onSubmit={(event) => event.preventDefault()}>
        <fieldset disabled={pending}>
          <label>標題<input value={fields.title} onChange={(event) => setField("title", event.target.value)} /></label>
          <label>
            分類
            <select value={fields.category} onChange={(event) => setField("category", event.target.value)}>
              <option value="">請選擇分類</option>
              {postCategories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>摘要<textarea rows={3} value={fields.excerpt} onChange={(event) => setField("excerpt", event.target.value)} /></label>
          <div className="admin-cover">
            <Image src={fields.image} alt="目前選擇的封面" width={240} height={160} />
            <div>
              <label>
                上傳圖片
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    // 清空選擇，讓同一張圖片可以再次上傳
                    event.target.value = "";
                    if (file) void upload(file);
                  }}
                />
              </label>
              <label>
                或選擇內建圖片
                <select value={fields.image} onChange={(event) => setField("image", event.target.value)}>
                  {fields.image.startsWith("/uploads/") && <option value={fields.image}>已上傳的圖片</option>}
                  {postImages.map((image) => <option key={image.src} value={image.src}>{image.label}</option>)}
                </select>
              </label>
              <label>圖片說明（選填）<input value={fields.imageAlt} onChange={(event) => setField("imageAlt", event.target.value)} /></label>
            </div>
          </div>

          <h2>內文</h2>
          {sections.map((section, index) => (
            <section className="admin-section" key={section.id} aria-label={`第 ${index + 1} 節`}>
              <div className="admin-section-bar">
                <span>第 {index + 1} 節</span>
                <div className="admin-actions">
                  <button type="button" className="admin-button" disabled={index === 0} onClick={() => moveSection(index, -1)}>上移</button>
                  <button type="button" className="admin-button" disabled={index === sections.length - 1} onClick={() => moveSection(index, 1)}>下移</button>
                  <button type="button" className="admin-button" disabled={sections.length === 1} onClick={() => removeSection(section)}>刪除</button>
                </div>
              </div>
              <label>小標<input value={section.title} onChange={(event) => setSection(section.id, { title: event.target.value })} /></label>
              <label>
                段落
                <textarea rows={9} value={section.body} onChange={(event) => setSection(section.id, { body: event.target.value })} />
                <small>按 Enter 換行就是新的段落。</small>
              </label>
            </section>
          ))}
          <button type="button" className="admin-button" onClick={() => { setSections((current) => [...current, { id: crypto.randomUUID(), title: "", body: "" }]); changed(); }}>＋ 新增一節</button>

          <label>書寫練習（選填）<textarea rows={3} value={fields.prompt} onChange={(event) => setField("prompt", event.target.value)} /></label>
        </fieldset>
        <div className="admin-save">
          <p className={message?.error ? "admin-error" : ""} role="status">
            {uploading ? "圖片上傳中…" : pending ? "儲存中…" : message?.text ?? (dirty ? "有尚未儲存的變更" : "")}
          </p>
          <div className="admin-actions">
            <button type="button" className="admin-button" disabled={pending || uploading} onClick={() => { if (confirmLeave()) router.push("/my-posts"); }}>取消</button>
            {originalSlug !== null && status === "published" && <Link className="admin-button" href={`/blog/${originalSlug}`} target="_blank">查看</Link>}
            <button type="button" className="admin-button" disabled={pending || uploading} onClick={() => save("draft")}>{status === "published" ? "改回草稿" : "存成草稿"}</button>
            <button type="button" className="admin-button admin-button-primary" disabled={pending || uploading} onClick={() => save("published")}>{status === "published" ? "更新文章" : "發布"}</button>
          </div>
        </div>
      </form>
    </>
  );
}
