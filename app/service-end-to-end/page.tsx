import type { Metadata } from "next";
import SimpleHeader from "@/components/SimpleHeader";
import SimpleFooter from "@/components/SimpleFooter";
import PageHero from "@/components/PageHero";
import CtaBanner from "@/components/CtaBanner";
import Callout from "@/components/Callout";

export const metadata: Metadata = {
  title: "End-to-End Service | Wanderland Organizer",
  description:
    "Wanderland Organizer ดูแลงานอีเวนต์แบบ End-to-End ครบทุกขั้นตอน ตั้งแต่ Discover, วางแผน, ครีเอทีฟ, เทคโนโลยี, โปรดักชัน, หน้างาน จนถึง Post Event",
};

const STEPS = [
  {
    n: "01",
    en: "Discover",
    th: "รับฟังและทำความเข้าใจ",
    desc: "เราเริ่มต้นจากการพูดคุยกับลูกค้า เพื่อทำความเข้าใจวัตถุประสงค์ กลุ่มเป้าหมาย งบประมาณ และภาพลักษณ์ที่ต้องการสื่อสาร ก่อนนำข้อมูลทั้งหมดมาวิเคราะห์และวางแนวทางของโครงการ",
  },
  {
    n: "02",
    en: "Strategy & Planning",
    th: "วางแผนอย่างเป็นระบบ",
    desc: "กำหนดแนวคิด รูปแบบงาน แผนการดำเนินงาน งบประมาณ กำหนดเวลา และการบริหารความเสี่ยง เพื่อให้ทุกขั้นตอนเป็นไปอย่างมีประสิทธิภาพตั้งแต่เริ่มต้น",
  },
  {
    n: "03",
    en: "Creative Design",
    th: "เปลี่ยนไอเดียให้กลายเป็นภาพจริง",
    desc: "ทีมงานออกแบบคอนเซ็ปต์ เวที ฉาก แสง สี เสียง กราฟิก และประสบการณ์ของผู้เข้าร่วมงาน เพื่อสร้างเอกลักษณ์ที่สะท้อนตัวตนของแบรนด์และวัตถุประสงค์ของงาน",
  },
  {
    n: "04",
    en: "Event Technology",
    th: "ยกระดับงานด้วยเทคโนโลยี",
    desc: "เราพัฒนาและติดตั้งระบบที่ช่วยให้การจัดงานเป็นไปอย่างราบรื่น ไม่ว่าจะเป็น",
    list: [
      "ระบบลงทะเบียนออนไลน์",
      "QR Code Check-in",
      "Event Website",
      "Event Application",
      "ระบบรายงานข้อมูลแบบ Real-Time",
      "ระบบออกใบประกาศนียบัตร",
    ],
    after: "พร้อมปรับแต่งให้เหมาะกับแต่ละโครงการ",
  },
  {
    n: "05",
    en: "Production",
    th: "ถ่ายทอดทุกช่วงเวลาสำคัญ",
    desc: "ให้บริการด้าน Creative Production ครบวงจร ทั้งงานภาพนิ่ง วิดีโอ Live Streaming Motion Graphic และสื่อประชาสัมพันธ์ เพื่อบันทึกทุกความประทับใจและต่อยอดการสื่อสารของแบรนด์",
  },
  {
    n: "06",
    en: "Event Execution",
    th: "ดูแลทุกวินาทีของวันงาน",
    desc: "ทีมงานของเราควบคุมการดำเนินงานทั้งหมด ตั้งแต่การติดตั้งอุปกรณ์ การประสานงานกับทุกฝ่าย การควบคุมลำดับพิธีการ ไปจนถึงการแก้ไขสถานการณ์เฉพาะหน้า เพื่อให้งานดำเนินไปอย่างราบรื่นและเป็นมืออาชีพ",
  },
  {
    n: "07",
    en: "Post Event",
    th: "มากกว่าวันงาน คือการต่อยอดความสำเร็จ",
    desc: "หลังจบงาน เรายังคงดูแลลูกค้าด้วยการส่งมอบภาพถ่าย วิดีโอ รายงานผลการดำเนินงาน ข้อมูลผู้เข้าร่วมงาน และข้อเสนอแนะต่าง ๆ เพื่อช่วยต่อยอดการประชาสัมพันธ์และวางแผนสำหรับโครงการในอนาคต",
  },
];

export default function ServiceEndToEndPage() {
  return (
    <>
      <SimpleHeader />
      <PageHero
        category="Services"
        title="End-to-End Service"
        tag="ครบทุกขั้นตอน ตั้งแต่แนวคิดแรก…จนถึงความประทับใจสุดท้าย"
        backHref="/#services"
        backLabel="กลับไปหน้าบริการ"
        bgImage="/assets/service-end-to-end.webp"
        bgPosition="center 30%"
      />

      <article className="mx-auto max-w-[960px] px-7 pt-16 pb-7.5">
        <p className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
          ที่ Wanderland Organizer เราเชื่อว่าความสำเร็จของงานอีเวนต์ไม่ได้เกิดขึ้นเพียงในวันงาน
          แต่เริ่มต้นตั้งแต่การทำความเข้าใจเป้าหมายของลูกค้า การวางแผนอย่างเป็นระบบ การสร้างสรรค์แนวคิดที่แตกต่าง
          ไปจนถึงการส่งมอบประสบการณ์ที่น่าประทับใจให้กับผู้เข้าร่วมงาน
        </p>
        <p className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
          ด้วยบริการแบบ End-to-End Service เราดูแลทุกขั้นตอนภายใต้ทีมงานเดียว
          เพื่อให้ทุกกระบวนการเชื่อมต่อกันอย่างมีประสิทธิภาพ ลดความซับซ้อนในการประสานงาน
          และทำให้ลูกค้าสามารถมั่นใจได้ว่า ทุกองค์ประกอบของงานจะดำเนินไปอย่างราบรื่น
        </p>

        <h2 className="mt-8.5 mb-4.5 text-[1.5rem] font-semibold">ขั้นตอนการทำงานของเรา</h2>
        <div className="my-2 grid gap-0">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className={`grid grid-cols-1 items-start gap-1.5 border-line py-7 min-[561px]:grid-cols-[auto_1fr] min-[561px]:gap-6.5 ${
                i === 0 ? "border-t-0" : "border-t"
              }`}
            >
              <div className="min-w-13 text-[2.1rem] leading-none font-extrabold text-blue">{s.n}</div>
              <div>
                <div className="text-[1.32rem] font-semibold tracking-[-.01em] text-white">{s.en}</div>
                <div className="my-0.75 text-[1.02rem] font-medium text-blue">{s.th}</div>
                <p className="text-[1.02rem] leading-[1.85] font-light text-muted">{s.desc}</p>
                {s.list && (
                  <ul className="mt-2.5 grid list-none gap-1.75 p-0">
                    {s.list.map((li) => (
                      <li key={li} className="flex items-center gap-2.5 text-[.98rem] text-[#cfd3d6]">
                        <span className="h-1.75 w-1.75 flex-none rounded-full bg-blue" />
                        {li}
                      </li>
                    ))}
                  </ul>
                )}
                {s.after && <p className="mt-2.5 text-[1.02rem] leading-[1.85] font-light text-muted">{s.after}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-9.5 rounded-[18px] border border-blue/25 bg-blue/6 px-6 py-8.5 text-center">
          <h3 className="mb-3.5 text-[clamp(1.3rem,3vw,1.9rem)] font-bold tracking-[.01em] text-white">
            One Team. One Vision. One Complete Solution.
          </h3>
          <p className="mx-auto max-w-[60ch] text-[1.05rem] leading-[1.9] font-light text-[#d8dcdf]">
            เพราะทุกโครงการมีรายละเอียดที่แตกต่างกัน Wanderland Organizer จึงรวบรวมบริการด้าน Event Organizer, Event
            Technology และ Creative Production ไว้ในทีมเดียว เพื่อให้ทุกขั้นตอนเชื่อมต่อกันอย่างสมบูรณ์
            ลดภาระการประสานงาน และส่งมอบผลลัพธ์ที่ตรงตามเป้าหมายของลูกค้า
          </p>
        </div>

        <Callout variant="centered">จากจินตนาการ…สู่ความจริงในทุกงานของคุณ</Callout>
      </article>

      <CtaBanner />
      <SimpleFooter />
    </>
  );
}
