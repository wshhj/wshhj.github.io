import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hero × 时珩 · 博客与资料库",
  description: "文档有序，查找从容。上传、管理与阅读你的文档和 PDF。",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
