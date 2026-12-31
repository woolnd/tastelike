import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "맛풀이",
  description: "처음 보는 한식을, 아는 맛으로 풀어 주는 메뉴판",
  appleWebApp: { title: "맛풀이" },
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="min-h-dvh bg-surface font-sans text-on-surface antialiased">{children}</body>
    </html>
  );
}
