import Image from "next/image";
import icFb from "@/public/assets/ic-fb.png";
import { SITE_CONFIG } from "@/lib/site-config";

export default function HomeFooter() {
  return (
    <footer className="border-t border-line bg-black px-7 pt-15 pb-10">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-12">
        <div className="max-w-[50ch]">
          <div className="mb-3 text-[1.15rem] leading-[1.4] font-semibold text-white">
            {SITE_CONFIG.legalName} (สำนักงานใหญ่)
          </div>
          <p className="text-[.95rem] leading-[1.75] text-muted">
            2/95 ซอย พุทธบูชา 9 แขวงบางมด เขตจอมทอง กรุงเทพมหานคร 10150
          </p>
        </div>
        <div>
          <h5 className="mb-4 text-[1rem] font-medium tracking-[.02em] text-white">ติดตามเรา</h5>
          <div className="flex flex-wrap gap-3">
            <a
              href={SITE_CONFIG.facebook.href}
              target="_blank"
              rel="noopener"
              aria-label="Facebook"
              className="grid h-9 w-9 place-items-center rounded-full transition hover:-translate-y-0.75 hover:brightness-110"
            >
              <Image src={icFb} alt="Facebook" className="h-9 w-9 object-contain" />
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-11.5 flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-line pt-6.5 text-[.965rem] text-[#5d6266]">
        <span>© 2026 {SITE_CONFIG.legalName} · สงวนลิขสิทธิ์</span>
        <span>Event · Exhibition · Seminar · Booth Organizer</span>
      </div>
    </footer>
  );
}
