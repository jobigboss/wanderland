export type Service = {
  slug: string;
  title: string;
  tag: string;
  description: string;
  bgImage: string;
  intro: string[];
  serviceList: string[];
  outro?: string;
  callout: string;
};

export const SERVICES: Service[] = [
  {
    slug: "event-organizer",
    title: "Event Organizer",
    tag: "เปลี่ยนทุกไอเดียให้กลายเป็นประสบการณ์ที่น่าจดจำ",
    description:
      "Wanderland Organizer รับจัดงานอีเวนต์แบบครบวงจร ตั้งแต่ Concept Design วางแผน บริหารงบประมาณ ประสานงาน จนถึงดำเนินงานวันจริง",
    bgImage: "/assets/service-event-organizer.webp",
    intro: [
      "Wanderland Organizer ให้บริการจัดงานอีเวนต์แบบครบวงจร ตั้งแต่การวางแนวคิด (Concept Design) การวางแผน การบริหารงบประมาณ การประสานงาน ไปจนถึงการดำเนินงานในวันจริง เพื่อให้ทุกงานเป็นไปอย่างราบรื่นและสร้างความประทับใจสูงสุด",
      "เราเชื่อว่า ทุกงานมีเรื่องราวที่แตกต่างกัน จึงออกแบบงานให้สอดคล้องกับวัตถุประสงค์ งบประมาณ และภาพลักษณ์ของลูกค้า ไม่ว่าจะเป็นงานขนาดเล็กหรือขนาดใหญ่ เราให้ความสำคัญกับทุกรายละเอียด เพื่อให้งานของคุณโดดเด่น มีเอกลักษณ์ และสร้างประสบการณ์ที่ผู้ร่วมงานจะจดจำ",
    ],
    serviceList: [
      "Corporate Event",
      "Conference & Seminar",
      "Exhibition & Trade Show",
      "Product Launch",
      "Grand Opening",
      "Wedding Planner",
      "Government Event",
      "Festival & Community Event",
      "Award Ceremony",
      "Private Party",
      "Event Planning & Event Management",
      "Venue & Vendor Coordination",
      "Stage, Lighting & Sound Management",
    ],
    callout: "เราดูแลทุกขั้นตอน… ตั้งแต่แนวคิดแรก จนถึงเสียงปรบมือสุดท้ายของงาน",
  },
  {
    slug: "event-technology",
    title: "Event Technology",
    tag: "ยกระดับงานอีเวนต์ด้วยเทคโนโลยีที่ทันสมัย",
    description:
      "Wanderland Organizer ให้บริการ Event Technology — ระบบลงทะเบียนออนไลน์ QR Check-in, Event Website/App, E-Certificate, Live Dashboard และอื่นๆ ครบวงจร",
    bgImage: "/assets/service-event-technology.webp",
    intro: [
      "ปัจจุบัน งานอีเวนต์ไม่ได้มีเพียงเวทีและผู้เข้าร่วมงาน แต่ยังต้องอาศัยเทคโนโลยีที่ช่วยให้การจัดงานมีประสิทธิภาพ รวดเร็ว และสร้างประสบการณ์ที่ดีให้กับผู้เข้าร่วม",
      "Wanderland Organizer ให้บริการพัฒนาโซลูชันด้าน Event Technology ที่ออกแบบเฉพาะสำหรับแต่ละงาน ช่วยลดขั้นตอนการทำงาน เพิ่มความแม่นยำของข้อมูล และช่วยให้ผู้จัดงานสามารถบริหารจัดการได้อย่างมืออาชีพ",
    ],
    serviceList: [
      "Online Registration System",
      "QR Code Check-in / Check-out",
      "Event Website",
      "Event Application",
      "Online Ticketing",
      "E-Certificate System",
      "Live Dashboard & Real-time Report",
      "Badge Printing System",
      "Lucky Draw System",
      "Voting & Survey System",
      "Live Streaming Integration",
      "Database & Attendee Management",
    ],
    outro:
      "เราออกแบบระบบให้ใช้งานง่าย รองรับทั้งงานสัมมนา งานประชุม งานนิทรรศการ งานวิ่ง งานแข่งขัน และอีเวนต์ทุกประเภท พร้อมรองรับการใช้งานทั้งในประเทศไทยและต่างประเทศ",
    callout: "เทคโนโลยีที่ดี… ไม่ใช่แค่ช่วยจัดงาน แต่ช่วยยกระดับประสบการณ์ของทุกคนในงาน",
  },
  {
    slug: "creative-production",
    title: "Creative Production",
    tag: "สร้างสรรค์ทุกเรื่องราว ผ่านงานภาพและสื่อคุณภาพ",
    description:
      "Wanderland Organizer ให้บริการ Creative Production — ถ่ายภาพ/วิดีโองานอีเวนต์ Highlight, After Movie, Live Streaming, Drone, Motion Graphic และผลิตสื่อครบวงจร",
    bgImage: "/assets/service-creative-production.webp",
    intro: [
      "ทุกภาพ ทุกวิดีโอ และทุกสื่อประชาสัมพันธ์ คือภาพลักษณ์ของแบรนด์และความทรงจำของงานอีเวนต์ เราจึงให้ความสำคัญกับการผลิตสื่อที่สามารถถ่ายทอดเรื่องราว อารมณ์ และตัวตนของลูกค้าได้อย่างครบถ้วน",
      "ทีม Creative Production ของ Wanderland Organizer พร้อมให้บริการตั้งแต่การวางแนวคิด การเขียนบท การถ่ายทำ ไปจนถึงการตัดต่อและผลิตสื่อในรูปแบบต่าง ๆ ด้วยอุปกรณ์มาตรฐานระดับมืออาชีพ",
    ],
    serviceList: [
      "Event Photography",
      "Event Videography",
      "Highlight Video",
      "After Movie",
      "Live Streaming",
      "Drone Photography & Videography",
      "Promotional Video",
      "Corporate Video",
      "Motion Graphic",
      "Graphic Design",
      "Presentation Design",
      "Social Media Content",
      "Video Editing",
      "Photo Retouching",
    ],
    outro:
      "เราเชื่อว่าผลงานที่ดี ไม่ได้เป็นเพียงสื่อประชาสัมพันธ์ แต่คือการบันทึกช่วงเวลาสำคัญให้กลายเป็นความทรงจำที่ทรงคุณค่า และสามารถนำไปต่อยอดการสื่อสารขององค์กรได้ในระยะยาว",
    callout: "เราสร้างสรรค์ทุกผลงาน เพื่อให้เรื่องราวของคุณถูกถ่ายทอดอย่างน่าประทับใจ",
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
