import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "천기누설 — 세상의 모든 운세",
  description:
    "사주, 타로, 별자리, 띠 운세, 궁합까지 — 동서양 운명학으로 엿보는 하늘의 비밀",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <header className="siteHeader">
          <Link href="/" className="siteLogo">
            ☯ 천기누설
          </Link>
        </header>
        {children}
      </body>
    </html>
  );
}
