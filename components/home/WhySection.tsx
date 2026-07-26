import Link from "next/link";
import Reveal from "@/components/Reveal";

const POINTS = [
  { n: "01", title: "ดูแลครบทุกขั้นตอน", desc: "วางแผน ผลิต หน้างาน จนสรุปผล จบในทีมเดียว" },
  { n: "02", title: "ออกแบบให้โดดเด่นและน่าจดจำ", desc: "ทุกงานออกแบบเฉพาะตัว ไม่ใช้แพ็กเกจสำเร็จรูป" },
  { n: "03", title: "ผสานเทคโนโลยีที่ทันสมัย", desc: "ระบบลงทะเบียน QR Check-in และเว็บไซต์อีเวนต์" },
  { n: "04", title: "ราคาโปร่งใส ไม่บวกแอบแฝง", desc: "ใบเสนอราคาละเอียด เห็นทุกบรรทัดก่อนตัดสินใจ" },
];

export default function WhySection() {
  return (
    <section id="about" className="border-y border-line bg-bg-2 py-15 min-[901px]:py-30">
      <div className="mx-auto max-w-[1240px] px-7">
        <h2 className="mb-5 inline-block text-[.865rem] font-medium tracking-[.34em] text-blue uppercase">
          Why Choose Us
        </h2>
        <div className="mt-12.5 grid grid-cols-1 items-center gap-9 min-[1025px]:grid-cols-2 min-[1025px]:gap-15">
          <Reveal>
            <p className="text-[1.475rem] leading-[1.6] font-light">
              เราไม่ใช่แค่ออแกไนเซอร์ — <b className="font-semibold text-blue">เราคือพาร์ทเนอร์ที่อยู่ข้างคุณ</b> ตั้งแต่วันแรกจนถึงวันงาน
              เพราะงานหนึ่งงานเกิดขึ้นได้ครั้งเดียว เราจึงทำทุกงานเหมือนเป็นงานของตัวเอง
            </p>
            <Link
              href="/about"
              className="mt-6.5 inline-flex min-h-11 items-center rounded-full border border-[#3a3d40] px-6 py-[11px] text-[1.045rem] font-medium text-white transition hover:border-blue hover:text-blue"
            >
              อ่านเพิ่มเติมเกี่ยวกับเรา →
            </Link>
          </Reveal>
          <Reveal>
            <ul className="grid gap-0">
              {POINTS.map((p) => (
                <li key={p.n} className="flex items-start gap-4 border-t border-line py-5">
                  <span className="flex-none basis-9.5 text-[1.025rem] font-semibold text-green">{p.n}</span>
                  <div>
                    <b className="font-medium">{p.title}</b>
                    <span className="mt-0.5 block text-[1.045rem] text-muted">{p.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
