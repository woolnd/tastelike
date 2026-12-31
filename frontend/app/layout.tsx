import type { Metadata } from "next";
import { IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";

const ibmPlexSansKr = IBM_Plex_Sans_KR({
  weight: ["400", "500", "700"],
  variable: "--font-ibm-plex-sans-kr",
  preload: false,
});

export const metadata: Metadata = {
  title: "맛풀이",
  description: "처음 보는 한식을, 아는 맛으로 풀어 주는 메뉴판",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={ibmPlexSansKr.variable}>
      <body className="min-h-screen bg-surface font-sans text-on-surface antialiased">
        {children}
      </body>
    </html>
  );
}
