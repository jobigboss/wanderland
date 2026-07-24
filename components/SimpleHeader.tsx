import Image from "next/image";
import Link from "next/link";
import logo from "@/public/assets/logo-wanderland.png";
import { SITE_CONFIG } from "@/lib/site-config";
import TrackedLink from "@/components/analytics/TrackedLink";

const MENU = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#services", label: "Services" },
  { href: "/#blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

export default function SimpleHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-[60] border-b border-line bg-black/78 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-[1240px] items-center justify-between px-7">
        <Link href="/#home" className="flex items-center">
          <Image src={logo} alt={SITE_CONFIG.name} className="h-[38px] w-auto" priority />
        </Link>
        <nav className="hidden gap-[30px] text-[.95rem] font-light text-[#d8dbdd] md:flex">
          {MENU.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-blue">
              {item.label}
            </Link>
          ))}
        </nav>
        <TrackedLink
          href="/#contact"
          event="cta_click"
          eventPayload={{ cta_id: "consult_free", cta_location: "simple_header" }}
          className="hidden rounded-full bg-blue px-6 py-[11px] text-[.92rem] font-semibold text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright md:inline-block"
        >
          ปรึกษาฟรี
        </TrackedLink>
      </div>
    </header>
  );
}
