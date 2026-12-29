"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 導覽列連結：位於該頁面或其子頁面時標示為目前頁面，底線樣式見 globals.css。
export default function NavLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`${href}/`);
  return <Link href={href} className={className} aria-current={current ? "page" : undefined}>{children}</Link>;
}
