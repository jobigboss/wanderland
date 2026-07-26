import TrackedLink from "@/components/analytics/TrackedLink";

export default function CtaBanner() {
  return (
    <section className="px-7 pt-14 pb-7.5 text-center">
      <h2 className="mb-2.5 text-[clamp(1.5rem,3.4vw,2.2rem)] font-bold">
        วางแผนจัดงาน? <span className="text-blue">ปรึกษาฟรี</span>
      </h2>
      <p className="mb-6 text-muted">
        ทักมาเล่าโจทย์ของคุณ เราจะช่วยทำให้งานของคุณกลายเป็นดินแดนแห่งประสบการณ์
      </p>
      <TrackedLink
        href="/#contact"
        event="cta_click"
        eventPayload={{ cta_id: "consult_free", cta_location: "cta_banner" }}
        className="inline-flex min-h-11 items-center rounded-full bg-blue px-6 py-[11px] text-[.92rem] font-semibold text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright"
      >
        ขอใบเสนอราคาฟรี
      </TrackedLink>
    </section>
  );
}
