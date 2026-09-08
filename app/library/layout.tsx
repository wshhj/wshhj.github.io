import type { Metadata } from "next";
export const metadata: Metadata = { title: "时珩 · 资料库", description: "上传、管理、预览和下载你的文档与 PDF，连接 Hero 博客与技术知识库。" };
export default function LibraryLayout({ children }: {children: React.ReactNode}) { return children; }
