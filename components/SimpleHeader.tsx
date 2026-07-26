"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-[60] border-b border-line bg-black/78 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-[1240px] items-center justify-between px-7">
        <Link href="/#home" className="flex min-h-11 items-center" onClick={closeMenu}>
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
          className="hidden min-h-11 items-center rounded-full bg-blue px-6 py-[11px] text-[.92rem] font-semibold text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright md:inline-flex"
        >
          ปรึกษาฟรี
        </TrackedLink>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          aria-expanded={open}
          className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] md:hidden"
        >
          <span className={`h-[2px] w-[26px] rounded bg-white transition-transform duration-250 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`h-[2px] w-[26px] rounded bg-white transition-opacity duration-250 ${open ? "opacity-0" : ""}`} />
          <span className={`h-[2px] w-[26px] rounded bg-white transition-transform duration-250 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>
      </div>

      {open && (
        <nav className="flex max-h-[calc(100vh-74px)] flex-col overflow-auto border-t border-line bg-[#0a0b0d] px-7 pt-2.5 pb-5 text-[1.1rem] md:hidden">
          {MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className="border-b border-line py-3.5 text-[#d8dbdd] transition-colors hover:text-blue"
            >
              {item.label}
            </Link>
          ))}
          <TrackedLink
            href="/#contact"
            event="cta_click"
            eventPayload={{ cta_id: "consult_free", cta_location: "simple_header" }}
            onClick={closeMenu}
            className="mt-4.5 inline-flex min-h-11 items-center justify-center rounded-full bg-blue px-6 py-[11px] text-center text-[.92rem] font-semibold text-[#02181c] transition hover:bg-blue-bright"
          >
            ปรึกษาฟรี
          </TrackedLink>
        </nav>
      )}
    </header>
  );
}
