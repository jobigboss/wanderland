"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const closeMenu = () => setOpen(false);

  // Focus management for the mobile menu: when it opens, move focus to the
  // first link so keyboard/screen-reader users land inside the revealed
  // content; when it closes, return focus to the toggle button. Escape closes.
  useEffect(() => {
    if (open) {
      mobileNavRef.current?.querySelector<HTMLElement>("a")?.focus();
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setOpen(false);
          toggleRef.current?.focus();
        }
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }
  }, [open]);

  const closeMenuAndRestoreFocus = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  useEffect(() => {
    let ticking = false;
    const applyScrollState = () => {
      ticking = false;
      setScrolled((prev) => {
        const next = window.scrollY > 12;
        return prev === next ? prev : next;
      });
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(applyScrollState);
    };
    applyScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[60] border-b bg-black/78 backdrop-blur-md transition-[box-shadow,border-color] duration-300 ${
        scrolled ? "border-line shadow-[0_8px_30px_rgba(0,0,0,.35)]" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-[1240px] items-center justify-between px-7">
        <Link href="/#home" className="group flex min-h-11 items-center" onClick={closeMenu}>
          <Image
            src={logo}
            alt={SITE_CONFIG.name}
            className="h-[38px] w-auto transition-[filter,transform] duration-300 group-hover:scale-105 group-hover:[filter:drop-shadow(0_0_10px_rgba(26,188,211,.55))]"
            priority
          />
        </Link>
        <nav className="hidden gap-[34px] text-[.95rem] font-medium tracking-[.02em] text-[#d8dbdd] md:flex">
          {MENU.map((item) => (
            <Link key={item.href} href={item.href} className="group relative py-2 transition-colors hover:text-blue">
              {item.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 bg-blue transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>
        <TrackedLink
          href="/#contact"
          event="cta_click"
          eventPayload={{ cta_id: "consult_free", cta_location: "simple_header" }}
          className="hidden min-h-11 items-center rounded-full bg-blue px-6 py-[11px] text-[.92rem] font-semibold text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright hover:shadow-[0_6px_24px_rgba(26,188,211,.4)] md:inline-flex"
        >
          ปรึกษาฟรี
        </TrackedLink>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] md:hidden"
        >
          <span className={`h-[2px] w-[26px] rounded bg-white transition-transform duration-250 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`h-[2px] w-[26px] rounded bg-white transition-opacity duration-250 ${open ? "opacity-0" : ""}`} />
          <span className={`h-[2px] w-[26px] rounded bg-white transition-transform duration-250 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>
      </div>

      {open && (
        <nav
          ref={mobileNavRef}
          id="mobile-menu"
          className="animate-menu-in flex max-h-[calc(100vh-74px)] flex-col overflow-auto border-t border-line bg-[#0a0b0d] px-7 pt-2.5 pb-5 text-[1.1rem] md:hidden"
        >
          {MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenuAndRestoreFocus}
              className="border-b border-line py-3.5 text-[#d8dbdd] transition-colors hover:text-blue"
            >
              {item.label}
            </Link>
          ))}
          <TrackedLink
            href="/#contact"
            event="cta_click"
            eventPayload={{ cta_id: "consult_free", cta_location: "simple_header" }}
            onClick={closeMenuAndRestoreFocus}
            className="mt-4.5 inline-flex min-h-11 items-center justify-center rounded-full bg-blue px-6 py-[11px] text-center text-[.92rem] font-semibold text-[#02181c] transition hover:bg-blue-bright"
          >
            ปรึกษาฟรี
          </TrackedLink>
        </nav>
      )}
    </header>
  );
}
