"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import icLine from "@/public/assets/ic-line.png";
import icTel from "@/public/assets/ic-tel.png";
import icMail from "@/public/assets/ic-mail.png";
import { SITE_CONFIG } from "@/lib/site-config";
import { CONTACT_REQUIRED_FIELDS } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics/events";

// Cloudflare Worker replacing the missing app/api/contact/route.ts on static
// export — see the RCA/Solution Design and Implementation Design docs. Public
// (NEXT_PUBLIC_) because it's read client-side and baked in at build time;
// the Worker URL itself isn't sensitive.
const CONTACT_ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;

function fieldClass(invalid: boolean) {
  return `w-full rounded-[10px] border bg-bg-2 px-4 py-3.5 font-[inherit] text-[1.075rem] text-white transition focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue ${
    invalid ? "border-[#ff6b6b]" : "border-line"
  }`;
}

export default function ContactSection() {
  const formRef = useRef<HTMLFormElement>(null);
  const okTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [showOk, setShowOk] = useState(false);
  const [showError, setShowError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form || submitting) return;

    let ok = true;
    const nextInvalid: Record<string, boolean> = {};
    for (const name of CONTACT_REQUIRED_FIELDS) {
      const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!el || !el.value.trim()) {
        nextInvalid[name] = true;
        ok = false;
      }
    }
    const email = (form.elements.namedItem("email") as HTMLInputElement | null)?.value.trim() ?? "";
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      nextInvalid.email = true;
      ok = false;
    }
    setInvalid(nextInvalid);

    if (!ok) {
      trackEvent("form_error", { form_id: "contact_section", reason: "validation" });
      return;
    }

    setShowOk(false);
    setShowError(false);

    if (!CONTACT_ENDPOINT) {
      trackEvent("form_error", { form_id: "contact_section", reason: "submit_failed" });
      setShowError(true);
      return;
    }

    setSubmitting(true);

    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const { ok: accepted } = (await res.json()) as { ok: boolean };

      if (accepted) {
        trackEvent("generate_lead", { form_id: "contact_section", event_category: "contact" });
        form.reset();
        setShowOk(true);
        clearTimeout(okTimer.current);
        okTimer.current = setTimeout(() => setShowOk(false), 3000);
      } else {
        trackEvent("form_error", { form_id: "contact_section", reason: "submit_failed" });
        setShowError(true);
      }
    } catch {
      trackEvent("form_error", { form_id: "contact_section", reason: "submit_failed" });
      setShowError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-black px-0 py-15 min-[901px]:py-30">
      <div className="mx-auto max-w-[1240px] px-7">
        <span className="mb-5 inline-block text-[.865rem] font-medium tracking-[.34em] text-blue uppercase">
          Contact Us
        </span>
        <h2 className="text-[clamp(2.125rem,5.4vw,4.325rem)] leading-[1.04] font-bold tracking-[-.01em] uppercase">
          เริ่มงาน<span className="text-blue">กับเรา</span>
        </h2>
        <p className="mt-4.5 max-w-[540px] text-muted">
          วางแผนจัดงาน? ปรึกษาฟรี! ทักมาเล่าโจทย์ของคุณ เราจะช่วยหาทางทำให้งานของคุณกลายเป็นดินแดนแห่งประสบการณ์
        </p>

        <Reveal className="mt-12.5 grid grid-cols-1 gap-8 min-[1025px]:grid-cols-2 min-[1025px]:gap-13.5">
          <form ref={formRef} noValidate onSubmit={handleSubmit}>
            {/* Honeypot: real visitors never see or fill this; a filled value
                signals a bot to the Worker. display:none removes it from
                layout, tab order, and the accessibility tree all at once. */}
            <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" />
            <div className="mb-4.5">
              <label htmlFor="contact-name" className="mb-2 block text-[.965rem] text-muted">ชื่อ-นามสกุล *</label>
              <input
                id="contact-name"
                name="name"
                placeholder="ชื่อของคุณ"
                aria-invalid={!!invalid.name}
                aria-describedby={invalid.name ? "contact-name-error" : undefined}
                className={fieldClass(!!invalid.name)}
              />
              {invalid.name && <div id="contact-name-error" className="mt-1.5 text-[.925rem] text-[#ff6b6b]">กรุณากรอกชื่อ</div>}
            </div>
            <div className="mb-4.5">
              <label htmlFor="contact-phone" className="mb-2 block text-[.965rem] text-muted">เบอร์ติดต่อ / LINE *</label>
              <input
                id="contact-phone"
                name="phone"
                placeholder="08x-xxx-xxxx"
                aria-invalid={!!invalid.phone}
                aria-describedby={invalid.phone ? "contact-phone-error" : undefined}
                className={fieldClass(!!invalid.phone)}
              />
              {invalid.phone && <div id="contact-phone-error" className="mt-1.5 text-[.925rem] text-[#ff6b6b]">กรุณากรอกเบอร์ติดต่อ</div>}
            </div>
            <div className="mb-4.5">
              <label htmlFor="contact-email" className="mb-2 block text-[.965rem] text-muted">อีเมล *</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                placeholder="you@email.com"
                aria-invalid={!!invalid.email}
                aria-describedby={invalid.email ? "contact-email-error" : undefined}
                className={fieldClass(!!invalid.email)}
              />
              {invalid.email && <div id="contact-email-error" className="mt-1.5 text-[.925rem] text-[#ff6b6b]">กรุณากรอกอีเมลให้ถูกต้อง</div>}
            </div>
            <div className="mb-4.5">
              <label htmlFor="contact-type" className="mb-2 block text-[.965rem] text-muted">ประเภทงาน</label>
              <select id="contact-type" name="type" className={fieldClass(false)}>
                <option>Event Organizer</option>
                <option>Exhibition / Booth</option>
                <option>Seminar &amp; Conference</option>
                <option>Event Technology / ระบบลงทะเบียน</option>
                <option>Photo &amp; Video</option>
                <option>Website &amp; Platform</option>
              </select>
            </div>
            <div className="mb-4.5">
              <label htmlFor="contact-msg" className="mb-2 block text-[.965rem] text-muted">รายละเอียดงาน *</label>
              <textarea
                id="contact-msg"
                name="msg"
                rows={4}
                placeholder="เล่าคร่าวๆ เช่น วันงาน จำนวนคน งบประมาณ"
                aria-invalid={!!invalid.msg}
                aria-describedby={invalid.msg ? "contact-msg-error" : undefined}
                className={fieldClass(!!invalid.msg)}
              />
              {invalid.msg && <div id="contact-msg-error" className="mt-1.5 text-[.925rem] text-[#ff6b6b]">กรุณากรอกรายละเอียด</div>}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center rounded-full bg-blue px-7 py-3.25 text-[1.045rem] font-medium text-[#02181c] transition hover:-translate-y-0.5 hover:bg-blue-bright disabled:pointer-events-none disabled:opacity-60"
            >
              {submitting ? "กำลังส่ง..." : "ส่งคำขอใบเสนอราคา"}
            </button>
            {showOk && (
              <div className="mt-3.5 rounded-[10px] border border-green bg-green/15 px-4.5 py-3.5 text-[1.025rem] text-[#7fe3ea]">
                ได้รับข้อมูลแล้ว ทีมงานจะติดต่อกลับโดยเร็ว ขอบคุณครับ
              </div>
            )}
            {showError && (
              <div className="mt-3.5 rounded-[10px] border border-[#ff6b6b] bg-[#ff6b6b]/15 px-4.5 py-3.5 text-[1.025rem] text-[#ffb3b3]">
                ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง  หรือติดต่อเราโดยตรงทาง LINE / โทรศัพท์
              </div>
            )}
          </form>

          <div>
            <div className="rounded-2xl border border-line bg-bg-2 p-8.5">
              <a
                href={SITE_CONFIG.line.href}
                target="_blank"
                rel="noopener"
                onClick={() => trackEvent("cta_click", { cta_id: "line", cta_location: "contact_section" })}
                className="group flex items-center gap-3.5 border-b border-line py-4"
              >
                <div className="grid h-10.5 w-10.5 flex-none place-items-center rounded-[10px] bg-blue/12 transition-colors group-hover:bg-blue/22">
                  <Image src={icLine} alt="" className="h-6.5 w-6.5 object-contain" />
                </div>
                <div>
                  <b className="text-[1.075rem] font-medium">LINE</b>
                  <br />
                  <span className="text-[.985rem] text-muted transition-colors group-hover:text-blue">
                    {SITE_CONFIG.line.id}
                  </span>
                </div>
              </a>
              <a
                href={SITE_CONFIG.phone.href}
                onClick={() => trackEvent("cta_click", { cta_id: "phone", cta_location: "contact_section" })}
                className="group flex items-center gap-3.5 border-b border-line py-4"
              >
                <div className="grid h-10.5 w-10.5 flex-none place-items-center rounded-[10px] bg-blue/12 transition-colors group-hover:bg-blue/22">
                  <Image src={icTel} alt="" className="h-6.5 w-6.5 object-contain" />
                </div>
                <div>
                  <b className="text-[1.075rem] font-medium">โทรศัพท์</b>
                  <br />
                  <span className="text-[.985rem] text-muted transition-colors group-hover:text-blue">
                    {SITE_CONFIG.phone.display}
                  </span>
                </div>
              </a>
              <a
                href={SITE_CONFIG.email.href}
                target="_blank"
                rel="noopener"
                onClick={() => trackEvent("cta_click", { cta_id: "email", cta_location: "contact_section" })}
                className="group flex items-center gap-3.5 border-b border-line py-4"
              >
                <div className="grid h-10.5 w-10.5 flex-none place-items-center rounded-[10px] bg-blue/12 transition-colors group-hover:bg-blue/22">
                  <Image src={icMail} alt="" className="h-6.5 w-6.5 object-contain" />
                </div>
                <div>
                  <b className="text-[1.075rem] font-medium">อีเมล</b>
                  <br />
                  <span className="text-[.985rem] text-muted transition-colors group-hover:text-blue">
                    {SITE_CONFIG.email.address}
                  </span>
                </div>
              </a>
              <div className="flex items-center gap-3.5 py-4">
                <div className="grid h-10.5 w-10.5 flex-none place-items-center rounded-[10px] bg-blue/12 text-[1.225rem] text-blue">
                  ⏱
                </div>
                <div>
                  <b className="text-[1.075rem] font-medium">เวลาทำการ</b>
                  <br />
                  <span className="text-[.985rem] text-muted">ทุกวัน 09:00 – 18:00 น.</span>
                </div>
              </div>
            </div>
            <div className="mt-4.5 h-55 overflow-hidden rounded-2xl border border-line [filter:invert(.92)_hue-rotate(180deg)_contrast(.9)]">
              <iframe
                title="แผนที่ตั้งสำนักงาน Wanderland Organizer"
                loading="lazy"
                src="https://maps.google.com/maps?q=13.6709064,100.4734333&z=16&output=embed"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
