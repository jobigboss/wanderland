"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import Reveal from "@/components/Reveal";
import { trackEvent } from "@/lib/analytics/events";

const POSTS = [
  {
    href: "/articles/event-organizer-full-service",
    img: "/assets/blog-1.jpg",
    cat: "Event Organizer",
    title: "รับจัดงานอีเว้นท์ครบวงจร เลือก Event Organizer อย่างไรให้ไม่พลาด",
    desc: "งานอีเว้นท์ที่ดีต้องวางแผนและมีทีมดูแลทุกขั้นตอน เลือกออแกไนเซอร์ครบวงจรอย่างไรให้ไม่พลาด",
  },
  {
    href: "/articles/seminar-conference-planning",
    img: "/assets/blog-2.jpg",
    cat: "Seminar & Conference",
    title: "รับจัดสัมมนาและประชุมองค์กร ต้องเตรียมอะไรบ้างให้งานดูมืออาชีพ",
    desc: "เช็กลิสต์เตรียมงานสัมมนา/ประชุมองค์กรให้ดูมืออาชีพ ตั้งแต่เวที ระบบลงทะเบียน จนถึงทีมหน้างาน",
  },
  {
    href: "/articles/exhibition-booth-design",
    img: "/assets/blog-3.jpg",
    cat: "Exhibition & Booth",
    title: "รับจัดบูธแสดงสินค้า Exhibition Booth ออกแบบอย่างไรให้แบรนด์ดูโดดเด่น",
    desc: "ออกแบบบูธให้สื่อภาพลักษณ์แบรนด์ ดึงดูดจากระยะไกล และเปลี่ยนผู้ชมให้เป็นลูกค้า",
  },
  {
    href: "/articles/online-registration-qr-checkin",
    img: "/assets/blog-4.jpg",
    cat: "Event Technology",
    title: "ระบบลงทะเบียนออนไลน์ QR Code Check-in และ E-Ticket สำหรับงานอีเวนต์",
    desc: "ลงทะเบียนล่วงหน้า รับ E-Ticket เช็กอินด้วย QR ลดคิว จัดการผู้เข้าร่วมแบบเรียลไทม์",
  },
  {
    href: "/articles/event-photo-video-content",
    img: "/assets/blog-5.jpg",
    cat: "Photo & Video",
    title: "ถ่ายภาพและวิดีโองานอีเวนต์ สำคัญอย่างไรต่อการประชาสัมพันธ์หลังจบงาน",
    desc: "เก็บโมเมนต์สำคัญเป็นภาพ/วิดีโอ เปลี่ยนงานอีเวนต์ให้เป็นคอนเทนต์ประชาสัมพันธ์ได้จริง",
  },
];

export default function BlogCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: Math.round(el.clientWidth * 0.8) * dir, behavior: "smooth" });
  };

  return (
    <section id="blog" className="bg-cream py-15 text-cream-ink min-[901px]:py-30">
      <div className="mx-auto max-w-[1240px] px-7">
        <span className="mb-5 inline-block text-[.865rem] font-medium tracking-[.34em] text-green-text uppercase">
          Blog
        </span>
        <h2 className="text-[clamp(2.125rem,5.4vw,4.325rem)] leading-[1.04] font-bold tracking-[-.01em] text-[#171a1d] uppercase">
          บทความ<span className="text-green">ของเรา</span>
        </h2>

        <Reveal className="mt-12.5">
          <div
            ref={trackRef}
            className="flex gap-5.5 overflow-x-auto px-1 pt-2 pb-4 [scroll-snap-type:x_proximity] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {POSTS.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                onClick={() => trackEvent("select_content", { content_type: "article", item_id: p.href })}
                className="flex flex-none basis-[clamp(260px,80vw,330px)] flex-col overflow-hidden rounded-2xl border border-black/7 bg-[#fffdf9] shadow-[0_10px_26px_rgba(0,0,0,.07)] transition-all duration-300 [scroll-snap-align:start] hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(0,0,0,.12)]"
              >
                <div className="relative h-50 overflow-hidden transition-transform duration-400">
                  <Image src={p.img} alt="" fill sizes="(min-width: 640px) 330px, 80vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-5.5 pb-6">
                  <div className="inline-block self-start rounded-full bg-green/12 px-3 py-1.25 text-[.72rem] font-semibold tracking-[.1em] text-green-text uppercase">
                    {p.cat}
                  </div>
                  <h3 className="mt-3.5 mb-2 line-clamp-2 text-[1.2rem] leading-[1.4] font-semibold text-[#171a1d]">
                    {p.title}
                  </h3>
                  <p className="line-clamp-2 text-[.95rem] leading-[1.6] font-light text-cream-muted">{p.desc}</p>
                  <span className="mt-4 text-[.86rem] font-semibold text-green-text">อ่านต่อ →</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-5.5 flex justify-center gap-3.5">
            <button
              type="button"
              aria-label="ก่อนหน้า"
              onClick={() => scroll(-1)}
              className="grid h-13.5 w-13.5 place-items-center rounded-full border-[1.5px] border-black/20 text-[1.4rem] text-[#171a1d] transition hover:border-[#171a1d] hover:bg-[#171a1d] hover:text-white"
            >
              &#8592;
            </button>
            <button
              type="button"
              aria-label="ถัดไป"
              onClick={() => scroll(1)}
              className="grid h-13.5 w-13.5 place-items-center rounded-full border-[1.5px] border-green text-[1.4rem] text-green-text transition hover:bg-green hover:text-white"
            >
              &#8594;
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
