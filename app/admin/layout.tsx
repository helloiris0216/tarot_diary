import type { Metadata } from "next";
import Header from "../components/header";

export const metadata: Metadata = {
  title: "文章管理｜Tarot Space",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-layout">
      <Header />
      <main className="admin-main">{children}</main>
    </div>
  );
}
