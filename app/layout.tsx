import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import RouteTracker from "@/components/analytics/RouteTracker";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-prompt",
});

export const metadata: Metadata = {
  title: "Wanderland Organizer — ให้ทุกงานของคุณกลายเป็นดินแดนแห่งประสบการณ์",
  description:
    "Wanderland Organizer รับจัดงานอีเวนต์ครบวงจร — Event Organizer, Event Technology, Creative Production พร้อมระบบลงทะเบียนและผลิตวิดีโอ ปรึกษาฟรี",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} scroll-smooth`}>
      {process.env.NEXT_PUBLIC_GTM_ID && <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />}
      <body className="font-[family-name:var(--font-prompt)] bg-bg text-white antialiased">
        <RouteTracker />
        {children}
      </body>
    </html>
  );
}
