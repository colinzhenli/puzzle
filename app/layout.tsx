import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "矩形拼图的完备外框 DFS",
  description: "用精确几何、外边环与可靠剪枝解释矩形拼图的完备搜索算法。",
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
      <body>{children}</body>
    </html>
  );
}
