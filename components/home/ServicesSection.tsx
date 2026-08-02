import Image from "next/image";
import Reveal from "@/components/Reveal";
import TrackedLink from "@/components/analytics/TrackedLink";

const SERVICES = [
  {
    n: "01",
    title: "Event Organizer",
    href: "/services/event-organizer",
    img: "/assets/svc-si1.webp",
    tags: ["Corporate Event", "Exhibition & Booth", "Seminar"],
  },
  {
    n: "02",
    title: "Event Technology",
    href: "/services/event-technology",
    img: "/assets/svc-si2.webp",
    tags: ["Registration", "QR Check-in", "Event Platform"],
  },
  {
    n: "03",
    title: "Creative Production",
    href: "/services/creative-production",
    img: "/assets/svc-si3.webp",
    tags: ["Photo & Video", "Website", "Content"],
  },
  {
    n: "04",
    title: "End-to-End Service",
    href: "/service-end-to-end",
    img: "/assets/svc-si4.webp",
    tags: ["Planning", "On-site", "Wrap-up Report"],
  },
];

export default function ServicesSection() {
  return (
    <section id="services" className="bg-cream py-15 text-cream-ink min-[901px]:py-30">
      <div className="mx-auto max-w-[1240px] px-7">
        <Reveal>
          <span className="mb-5 inline-block text-[.865rem] font-medium tracking-[.34em] text-green-text uppercase">
            Our Services
          </span>
          <h2 className="text-[clamp(2.125rem,5.4vw,4.325rem)] leading-[1.04] font-bold tracking-[-.01em] text-[#171a1d] uppercase">
            บริการ<span className="text-green">ของเรา</span>
          </h2>
        </Reveal>
      </div>

      <div className="mx-auto mt-12.5 max-w-[1240px] px-1.5">
        <div className="svc-row grid grid-cols-1 gap-6 px-5 min-[481px]:grid-cols-2 min-[1025px]:grid-cols-4">
          {SERVICES.map((s) => (
            <Reveal key={s.href} className="svc group">
              <div className="relative mb-4 aspect-[4/5] overflow-hidden rounded-xl shadow-[0_8px_22px_rgba(0,0,0,.1)] transition-transform duration-400 group-hover:scale-[1.03] group-hover:shadow-[0_0_0_2px_var(--color-blue),0_16px_40px_rgba(26,188,211,.45)]">
                <Image
                  src={s.img}
                  alt=""
                  fill
                  sizes="(min-width: 1025px) 25vw, (min-width: 481px) 50vw, 100vw"
                  className="object-cover"
                />
                <TrackedLink
                  href={s.href}
                  event="select_content"
                  eventPayload={{ content_type: "service", item_id: s.href }}
                  aria-label={`ดูรายละเอียด ${s.title}`}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-[inherit] bg-linear-to-b from-blue/90 to-green/94 p-4 text-center opacity-0 transition-opacity duration-350 group-hover:opacity-100"
                >
                  <span className="translate-y-3 rounded-full border-[1.5px] border-[#08252a] px-6 py-2.75 text-[.92rem] font-semibold text-[#08252a] transition-transform duration-350 group-hover:translate-y-0">
                    ดูรายละเอียด →
                  </span>
                </TrackedLink>
              </div>
              <h3 className="text-center text-[1.18rem] font-semibold text-[#171a1d]">{s.title}</h3>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {s.tags.map((t) => (
                  <span key={t} className="rounded-full border border-black/16 px-3.25 py-1.25 text-[.905rem] text-cream-muted">
                    {t}
                  </span>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
