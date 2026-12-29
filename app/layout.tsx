import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import UserProvider from "./components/user-provider";
import VisitorWelcome from "./components/visitor-welcome";
import LotteryModal from "./components/lottery-modal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tarot Space｜塔羅牌日記",
  description: "一個分享塔羅、直覺與生活的書寫空間。從一張牌、一個問題開始，慢慢認識今天的自己。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <UserProvider>
          <VisitorWelcome />
          {children}
        </UserProvider>
        <LotteryModal />
      </body>
    </html>
  );
}
