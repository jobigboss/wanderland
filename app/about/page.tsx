import type { Metadata } from "next";
import Image from "next/image";
import SimpleHeader from "@/components/SimpleHeader";
import SimpleFooter from "@/components/SimpleFooter";
import PageHero from "@/components/PageHero";
import CtaBanner from "@/components/CtaBanner";
import fox from "@/public/assets/fox.png";

export const metadata: Metadata = {
  title: "เกี่ยวกับเรา | Wanderland Organizer",
  description:
    "Wanderland Organizer บริษัทผู้ให้บริการ Event Organizer, Event Technology และ Creative Production ครบวงจร เพราะทุกงานคือโลกแห่งความมหัศจรรย์",
};

const MISSIONS = [
  {
    n: "01",
    title: "Create Exceptional Experiences",
    desc: "สร้างสรรค์งานอีเวนต์ที่สะท้อนตัวตนและเป้าหมายของลูกค้า พร้อมมอบประสบการณ์ที่น่าประทับใจในทุกช่วงเวลา",
  },
  {
    n: "02",
    title: "Integrate Technology",
    desc: "พัฒนาและนำเทคโนโลยีมาประยุกต์ใช้ เพื่อยกระดับประสิทธิภาพการบริหารจัดการงานอีเวนต์ และสร้างประสบการณ์ที่ทันสมัยให้กับผู้เข้าร่วมงาน",
  },
  {
    n: "03",
    title: "Deliver Professional Production",
    desc: "ผลิตสื่อภาพนิ่ง วิดีโอ และคอนเทนต์คุณภาพสูง ที่สามารถสื่อสารเรื่องราวและสร้างคุณค่าให้กับแบรนด์ของลูกค้า",
  },
  {
    n: "04",
    title: "Build Lasting Partnerships",
    desc: "ดำเนินธุรกิจด้วยความซื่อสัตย์ โปร่งใส และสร้างความสัมพันธ์ระยะยาวกับลูกค้า พันธมิตร และทีมงาน",
  },
  {
    n: "05",
    title: "Never Stop Innovating",
    desc: "พัฒนาความคิดสร้างสรรค์ เทคโนโลยี และมาตรฐานการให้บริการอย่างต่อเนื่อง เพื่อก้าวทันการเปลี่ยนแปลงของโลกอีเวนต์",
  },
];

const VALUES = [
  { l: "W", title: "Wonder", desc: "สร้างความมหัศจรรย์และความประทับใจในทุกผลงาน" },
  { l: "A", title: "Accountability", desc: "รับผิดชอบในทุกหน้าที่ พร้อมส่งมอบงานด้วยคุณภาพและความตรงต่อเวลา" },
  { l: "N", title: "Novelty", desc: "กล้าคิด กล้าสร้างสรรค์ และมองหาแนวทางใหม่อยู่เสมอ" },
  { l: "D", title: "Dedication", desc: "ทำงานด้วยความตั้งใจ ใส่ใจในทุกรายละเอียด และไม่หยุดพัฒนาคุณภาพ" },
  { l: "E", title: "Excellence", desc: "มุ่งมั่นสู่ความเป็นเลิศในทุกบริการ ทุกกระบวนการ และทุกประสบการณ์ที่ลูกค้าได้รับ" },
  { l: "R", title: "Reliability", desc: "สร้างความไว้วางใจ ด้วยความซื่อสัตย์ ความโปร่งใส และการทำงานอย่างมืออาชีพ" },
];

export default function AboutPage() {
  return (
    <>
      <SimpleHeader />
      <PageHero
        category="About Us"
        title="เกี่ยวกับเรา"
        tag="เพราะทุกงานคือโลกแห่งความมหัศจรรย์"
        backHref="/#home"
        backLabel="กลับหน้าแรก"
        bgImage="/assets/about-hero.webp"
      />

      <article className="mx-auto max-w-[960px] px-7 pt-16 pb-7.5">
        <p className="mb-[1.3em] text-[clamp(1.4rem,3vw,2rem)] leading-[1.55] font-medium text-white">
          &ldquo;จากจินตนาการ…สู่ความจริงในทุกงานของคุณ&rdquo;
        </p>
        <p className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
          <b className="font-semibold text-white">Wanderland Organizer</b> คือบริษัทผู้ให้บริการด้าน Event Organizer, Event
          Technology และ Creative Production แบบครบวงจร ที่มุ่งมั่นสร้างประสบการณ์อันน่าประทับใจผ่านการผสาน
          ความคิดสร้างสรรค์ เทคโนโลยี และการบริหารจัดการอย่างมืออาชีพ
        </p>
        <p className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
          เราเชื่อว่า ทุกงานมีเรื่องราว และทุกเรื่องราวควรได้รับการถ่ายทอดอย่างดีที่สุด ไม่ว่าจะเป็นงานแต่งงาน งานสัมมนา
          งานนิทรรศการ งานเปิดตัวสินค้า หรือกิจกรรมองค์กร ทุกโครงการเริ่มต้นจากการรับฟังความต้องการของลูกค้า
          ก่อนพัฒนาเป็นแนวคิดที่มีเอกลักษณ์ และดำเนินงานอย่างพิถีพิถันในทุกขั้นตอน
        </p>
        <p className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
          นอกจากการจัดงานอีเวนต์ เรายังให้บริการด้าน Event Technology อาทิ ระบบลงทะเบียนออนไลน์ เว็บไซต์ แอปพลิเคชัน
          และโซลูชันดิจิทัลสำหรับงานอีเวนต์ รวมถึงบริการ Creative Production ไม่ว่าจะเป็นงานภาพนิ่ง วิดีโอ Motion Graphic
          และสื่อประชาสัมพันธ์ เพื่อให้ลูกค้าได้รับบริการที่ครบวงจรจากทีมงานเดียว
        </p>
        <p className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
          สำหรับเรา ความสำเร็จของงานไม่ได้วัดจากความสวยงามเพียงอย่างเดียว แต่คือการสร้างประสบการณ์ที่ผู้เข้าร่วมงานจดจำ
          ความไว้วางใจจากลูกค้า และผลลัพธ์ที่ตอบโจทย์เป้าหมายของทุกโครงการ
        </p>
        <div className="mt-9 mb-2 rounded-2xl border border-blue/25 border-l-4 border-l-blue bg-blue/8 px-7.5 py-6.5 text-center">
          <p className="text-[1.2rem] leading-[1.7] font-medium text-white">
            Wanderland Organizer พร้อมเปลี่ยนทุกไอเดียให้กลายเป็นประสบการณ์ที่น่าจดจำ
            และทำให้ทุกช่วงเวลาสำคัญ กลายเป็นโลกแห่งความมหัศจรรย์
          </p>
        </div>
      </article>

      <section className="mx-auto max-w-[960px] px-7">
        <div className="border-t border-line py-12.5">
          <span className="mb-3.5 inline-block text-[.74rem] font-semibold tracking-[.18em] text-blue uppercase">
            Vision
          </span>
          <h2 className="mb-4.5 text-[clamp(1.6rem,3.6vw,2.4rem)] font-bold">วิสัยทัศน์</h2>
          <p className="mb-4 text-[clamp(1.2rem,2.6vw,1.55rem)] leading-[1.5] font-medium text-blue">
            มุ่งสู่การเป็นผู้นำด้าน Creative Event &amp; Technology Solution ของประเทศไทย
          </p>
          <p className="text-[1.1rem] leading-[1.9] font-light text-[#d8dcdf]">
            เรามุ่งมั่นสร้างมาตรฐานใหม่ให้กับอุตสาหกรรมอีเวนต์ ด้วยการผสาน ความคิดสร้างสรรค์ เทคโนโลยี และการผลิตสื่อคุณภาพ
            เพื่อส่งมอบประสบการณ์ที่เหนือความคาดหมาย และเป็นพันธมิตรที่ลูกค้าไว้วางใจในทุกโครงการ
          </p>
        </div>

        <div className="border-t border-line py-12.5">
          <span className="mb-3.5 inline-block text-[.74rem] font-semibold tracking-[.18em] text-blue uppercase">
            Mission
          </span>
          <h2 className="mb-4.5 text-[clamp(1.6rem,3.6vw,2.4rem)] font-bold">พันธกิจ</h2>
          <div className="mt-1.5 grid gap-3.5">
            {MISSIONS.map((m) => (
              <div key={m.n} className="flex items-start gap-4.5 rounded-2xl border border-line bg-white/3 px-5.5 py-5">
                <span className="flex-none basis-8 text-[1.1rem] font-bold text-blue">{m.n}</span>
                <div>
                  <h3 className="mb-1 text-[1.12rem] font-semibold text-white">{m.title}</h3>
                  <p className="text-[1rem] leading-[1.7] font-light text-muted">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-line py-12.5">
          <span className="mb-3.5 inline-block text-[.74rem] font-semibold tracking-[.18em] text-blue uppercase">
            Core Values
          </span>
          <h2 className="mb-4.5 text-[clamp(1.6rem,3.6vw,2.4rem)] font-bold">ค่านิยมองค์กร</h2>
          <div
            className="my-1 mb-6.5 bg-[length:280%_100%] bg-clip-text text-[clamp(2.6rem,8vw,5rem)] leading-none font-extrabold tracking-[.14em] text-transparent animate-flow"
            style={{ backgroundImage: "linear-gradient(100deg,#1abcd3,#0e949b,#7df0ff,#1abcd3)" }}
          >
            W
            <Image
              src={fox}
              alt="A"
              className="mx-[.03em] inline-block h-[.9em] w-auto origin-center animate-fox-spin align-[-.12em] [filter:drop-shadow(0_0_12px_rgba(26,188,211,.45))]"
            />
            NDER
          </div>
          <div className="grid grid-cols-1 gap-3.5 min-[681px]:grid-cols-2">
            {VALUES.map((v) => (
              <div key={v.l} className="flex items-start gap-4 rounded-2xl border border-line bg-white/2 p-4.5">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-blue/14 text-[1.4rem] font-extrabold text-blue">
                  {v.l}
                </span>
                <div>
                  <h3 className="mb-0.75 text-[1.05rem] font-semibold text-white">{v.title}</h3>
                  <p className="text-[.95rem] leading-[1.6] font-light text-muted">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
      <SimpleFooter />
    </>
  );
}
