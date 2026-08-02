import type { Metadata } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import RouteTracker from "@/components/analytics/RouteTracker";
import { SITE_CONFIG } from "@/lib/site-config";
import "./globals.css";

const TITLE = "Wanderland Organizer — ให้ทุกงานของคุณกลายเป็นดินแดนแห่งประสบการณ์";
const DESCRIPTION =
  "Wanderland Organizer รับจัดงานอีเวนต์ครบวงจร — Event Organizer, Event Technology, Creative Production พร้อมระบบลงทะเบียนและผลิตวิดีโอ ปรึกษาฟรี";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: SITE_CONFIG.name,
    locale: "th_TH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="scroll-smooth">
      {process.env.NEXT_PUBLIC_GTM_ID && <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />}
      <body className="font-[family-name:var(--font-prompt)] bg-bg text-white antialiased">
        <RouteTracker />
        {children}
      </body>
    </html>
  );
}
