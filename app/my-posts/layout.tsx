import type { Metadata } from "next";
import Header from "../components/header";

export const metadata: Metadata = {
  title: "我的文章｜Tarot Space",
  robots: { index: false, follow: false },
};

export default function MyPostsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-layout">
      <Header />
      <main className="admin-main">{children}</main>
    </div>
  );
}
