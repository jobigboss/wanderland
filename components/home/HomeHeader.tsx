"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics/events";

const SERVICE_LINKS = ["Event Organizer", "Event Technology", "Creative Production"];

export default function HomeHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-80 transition-[background,backdrop-filter] duration-350 ${
        scrolled || open ? "border-b border-line bg-black/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[70px] max-w-[1240px] items-center justify-between px-7 min-[901px]:h-[84px]">
        <nav aria-label="เมนูหลัก">
          <ul
            className={`flex-col gap-0 text-[1.175rem] tracking-[.04em] min-[901px]:static min-[901px]:flex min-[901px]:max-h-none min-[901px]:flex-row min-[901px]:gap-9 min-[901px]:overflow-visible min-[901px]:border-0 min-[901px]:bg-transparent min-[901px]:p-0 min-[901px]:text-[1.025rem] ${
              open
                ? "absolute inset-x-0 top-[70px] flex max-h-[calc(100vh-70px)] overflow-auto border-t border-b border-line bg-[#0a0b0d] px-7 pt-2.5 pb-5"
                : "hidden"
            }`}
          >
            <li className="list-none">
              <Link href="/#home" onClick={closeMenu} className="group relative inline-block w-full py-3.5 text-[#d8dbdd] transition-colors hover:text-blue min-[901px]:w-auto min-[901px]:py-7.5">
                Home
              </Link>
            </li>
            <li className="list-none">
              <Link href="/about" onClick={closeMenu} className="group relative inline-block w-full py-3.5 text-[#d8dbdd] transition-colors hover:text-blue min-[901px]:w-auto min-[901px]:py-7.5">
                About
              </Link>
            </li>
            <li className="group/drop relative list-none">
              <button
                type="button"
                aria-haspopup="true"
                className="relative inline-block w-full cursor-pointer py-3.5 text-left text-[#d8dbdd] transition-colors group-hover/drop:text-blue group-focus-within/drop:text-blue min-[901px]:w-auto min-[901px]:py-7.5"
              >
                Services ▾
              </button>
              <div className="static min-w-0 rounded-none border-0 bg-transparent p-0 py-0 pb-2.5 pl-4 opacity-100 min-[901px]:absolute min-[901px]:top-[74px] min-[901px]:left-1/2 min-[901px]:min-w-[230px] min-[901px]:-translate-x-1/2 min-[901px]:translate-y-2 min-[901px]:rounded-xl min-[901px]:border min-[901px]:border-line min-[901px]:bg-[#0c0d0f] min-[901px]:p-2.5 min-[901px]:opacity-0 min-[901px]:invisible min-[901px]:transition-all min-[901px]:duration-220 min-[901px]:group-hover/drop:visible min-[901px]:group-hover/drop:translate-y-0 min-[901px]:group-hover/drop:opacity-100 min-[901px]:group-focus-within/drop:visible min-[901px]:group-focus-within/drop:translate-y-0 min-[901px]:group-focus-within/drop:opacity-100">
                {SERVICE_LINKS.map((label) => (
                  <Link
                    key={label}
                    href="/#services"
                    onClick={closeMenu}
                    className="block rounded-lg px-3.5 py-2.75 text-[1.025rem] text-[#c3c7ca] transition-colors hover:bg-bg-3 hover:text-blue"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </li>
            <li className="list-none">
              <Link href="/#blog" onClick={closeMenu} className="relative inline-block w-full py-3.5 text-[#d8dbdd] transition-colors hover:text-blue min-[901px]:w-auto min-[901px]:py-7.5">
                Blog
              </Link>
            </li>
            <li className="list-none">
              <Link href="/#contact" onClick={closeMenu} className="relative inline-block w-full py-3.5 text-[#d8dbdd] transition-colors hover:text-blue min-[901px]:w-auto min-[901px]:py-7.5">
                Contact
              </Link>
            </li>
          </ul>
        </nav>

        <Link
          href="/#contact"
          onClick={() => trackEvent("cta_click", { cta_id: "consult_free", cta_location: "home_header" })}
          className="hidden min-h-11 rounded-full bg-blue px-7 py-3.25 text-[1.045rem] font-medium text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright min-[901px]:inline-flex min-[901px]:items-center"
        >
          ปรึกษาฟรี
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          aria-expanded={open}
          className="ml-auto flex h-11 w-11 flex-col items-center justify-center gap-[5px] min-[901px]:hidden"
        >
          <span className={`h-[2px] w-[26px] rounded bg-white transition-transform duration-250 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`h-[2px] w-[26px] rounded bg-white transition-opacity duration-250 ${open ? "opacity-0" : ""}`} />
          <span className={`h-[2px] w-[26px] rounded bg-white transition-transform duration-250 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>
      </div>
    </header>
  );
}
