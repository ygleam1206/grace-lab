import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SiteBackground from "@/components/SiteBackground";
import PageTransition from "@/components/PageTransition";
import PageContentFade from "@/components/PageContentFade";
import MusicPlayer from "@/components/MusicPlayer";

export const metadata: Metadata = {
  title: "Grace's Blog",
  description: "个人知识库与学习管理系统",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <SiteBackground />
        <PageTransition />
        <Navbar />
        <MusicPlayer />
        <main className="max-w-6xl mx-auto px-4 py-8 relative z-10">
          <PageContentFade>{children}</PageContentFade>
        </main>
        {/* 不蒜子：把站点 PV/UV 写进 SiteVisits 的占位元素，页面上的访问量由它提供 */}
        <Script
          id="busuanzi"
          src="https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
