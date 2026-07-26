import Image from "next/image";
import Link from "next/link";
import logo from "@/public/assets/logo-wanderland.png";
import { SITE_CONFIG } from "@/lib/site-config";

export default function SimpleFooter() {
  return (
    <footer className="mt-10 border-t border-line px-7 py-10 text-[.9rem] text-muted">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-5">
        <Link href="/#home" className="inline-flex items-center py-1.5">
          <Image src={logo} alt={SITE_CONFIG.name} className="h-[42px] w-auto" />
        </Link>
        <span>
          © 2026 {SITE_CONFIG.name} · LINE {SITE_CONFIG.line.id} · {SITE_CONFIG.phone.display}
        </span>
      </div>
    </footer>
  );
}
