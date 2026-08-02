import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section
      className="relative flex min-h-screen items-center overflow-hidden py-26 px-0"
      style={{
        background:
          "radial-gradient(120% 90% at 80% 10%,rgba(26,188,211,.16),transparent 55%),radial-gradient(90% 80% at 0% 100%,rgba(14,148,155,.14),transparent 55%),#000",
      }}
    >
      <div className="absolute inset-0 z-0 animate-hero-fade">
        <Image
          src="/assets/hero-bg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-[1.02] object-cover animate-hero-zoom"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg,rgba(3,4,6,.97) 0%,rgba(3,4,6,.92) 30%,rgba(4,5,7,.66) 50%,rgba(5,6,8,.2) 76%,transparent 100%),linear-gradient(0deg,rgba(3,4,6,.6),transparent 40%)",
          }}
        />
      </div>

      <div className="relative z-2 mx-auto w-full max-w-[1240px] px-6 text-center min-[901px]:px-12 min-[901px]:text-left">
        <div className="mx-auto max-w-[620px] min-[901px]:mx-0">
          <h1
            className="animate-upfade text-[clamp(1.83rem,4.2vw,3.3rem)] leading-[1.2] font-bold tracking-[-.01em] opacity-0 [text-shadow:0_2px_20px_rgba(0,0,0,.65),0_0_3px_rgba(0,0,0,.5)]"
            style={{ animationDelay: ".18s" }}
          >
            <span className="min-[901px]:whitespace-nowrap">ให้ทุกงานของคุณ กลายเป็น</span>
            <br />
            <span className="text-blue px-[.04em]">ดินแดน แห่งประสบการณ์</span>
          </h1>

          <p className="mt-[1.6em] mb-[2.2em] text-[clamp(.92rem,1.46vw,1.19rem)] leading-[1.8] font-light text-[#c4c8cb] [text-shadow:0_2px_20px_rgba(0,0,0,.65),0_0_3px_rgba(0,0,0,.5)]">
            <span className="block translate-y-4 animate-lineup opacity-0" style={{ animationDelay: ".40s" }}>
              <span className="text-[1.34em] font-semibold text-blue">วันเดอร์แลนด์</span> ผู้ให้บริการจัดงานอีเว้นต์
              <span className="font-medium text-blue-glow">ครบวงจร</span> ออกแบบ วางแผน
            </span>
            <span className="block translate-y-4 animate-lineup opacity-0" style={{ animationDelay: ".54s" }}>
              และบริหารจัดการงานตั้งแต่คอนเซ็ปต์ ระบบลงทะเบียน ไปจนถึงภาพและวิดีโอ
            </span>
            <span className="block translate-y-4 animate-lineup opacity-0" style={{ animationDelay: ".68s" }}>
              <span className="animate-hl-glow font-medium text-blue-glow">จบในทีมเดียว</span>
            </span>
          </p>

          <div
            className="flex flex-wrap justify-center gap-4 opacity-0 animate-upfade min-[901px]:justify-start"
            style={{ animationDelay: ".46s" }}
          >
            <Link
              href="/#services"
              className="animate-btn-pulse inline-flex min-h-11 items-center gap-2 rounded-full bg-blue px-8 py-[.85em] text-[1rem] font-medium text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright"
            >
              ดูบริการของเรา
            </Link>
            <Link
              href="/#contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#3a3d40] px-8 py-[.85em] text-[1rem] font-medium text-white transition hover:border-blue hover:text-blue"
            >
              เริ่มงานกับเรา
            </Link>
          </div>
        </div>
      </div>

      <Link
        href="/#services"
        aria-label="เลื่อนลง"
        className="absolute bottom-27 left-1/2 z-3 hidden -translate-x-1/2 flex-col items-center gap-2.5 text-[.845rem] tracking-[.28em] text-[#8b9094] uppercase min-[901px]:flex"
      >
        Scroll
        <span className="h-4 w-4 animate-down rotate-45 border-r-2 border-b-2 border-blue" />
      </Link>
    </section>
  );
}
