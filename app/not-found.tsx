import type { Metadata } from "next";
import Link from "next/link";
import SimpleHeader from "@/components/SimpleHeader";
import SimpleFooter from "@/components/SimpleFooter";

export const metadata: Metadata = {
  title: "ไม่พบหน้าที่คุณค้นหา | Wanderland Organizer",
  description: "ขออภัย ไม่พบหน้าที่คุณกำลังมองหา",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SimpleHeader />
      <main className="flex min-h-[calc(100vh-74px)] flex-col items-center justify-center px-7 pt-[74px] text-center">
        <span className="text-[clamp(5rem,18vw,9rem)] leading-none font-extrabold tracking-[-.02em] text-blue">
          404
        </span>
        <h1 className="mt-4 text-[clamp(1.5rem,4vw,2.25rem)] font-bold tracking-[-.01em]">
          ไม่พบหน้าที่คุณค้นหา
        </h1>
        <p className="mt-4 max-w-[460px] text-muted">
          ขออภัย หน้าที่คุณกำลังมองหาอาจถูกย้าย ลบ หรือไม่เคยมีอยู่ ลองกลับไปที่หน้าแรกเพื่อเริ่มต้นใหม่
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full bg-blue px-7 py-3 text-[1rem] font-semibold text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright"
          >
            กลับหน้าแรก
          </Link>
          <Link
            href="/#contact"
            className="inline-flex min-h-11 items-center rounded-full border border-line px-7 py-3 text-[1rem] font-medium text-white transition hover:border-blue hover:text-blue"
          >
            ติดต่อเรา
          </Link>
        </div>
      </main>
      <SimpleFooter />
    </>
  );
}
