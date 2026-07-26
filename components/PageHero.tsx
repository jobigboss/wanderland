import Image from "next/image";
import Link from "next/link";

type PageHeroProps = {
  category: string;
  title: string;
  tag?: string;
  meta?: string;
  backHref: string;
  backLabel: string;
  bgImage: string;
  bgPosition?: string;
  minHeight?: string;
  variant?: "default" | "article";
};

const GRADIENTS = {
  default:
    "linear-gradient(180deg,rgba(5,6,8,.45) 0%,rgba(5,6,8,.35) 28%,rgba(5,6,8,.78) 62%,rgba(5,6,8,.99) 100%)",
  article:
    "linear-gradient(180deg,rgba(5,6,8,.55) 0%,rgba(5,6,8,.2) 35%,rgba(5,6,8,.92) 100%)",
};

export default function PageHero({
  category,
  title,
  tag,
  meta,
  backHref,
  backLabel,
  bgImage,
  bgPosition = "center",
  minHeight = "clamp(440px,66vh,640px)",
  variant = "default",
}: PageHeroProps) {
  return (
    <section
      className="relative flex items-end overflow-hidden"
      style={{ minHeight }}
    >
      <Image
        src={bgImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="scale-[1.02] object-cover"
        style={{ objectPosition: bgPosition }}
      />
      <div className="absolute inset-0" style={{ background: GRADIENTS[variant] }} />
      <div className="relative z-10 mx-auto w-full max-w-[960px] px-7 pb-13.5">
        <Link href={backHref} className="mb-5.5 inline-flex items-center gap-2 text-[.92rem] text-[#cfd3d6] transition-colors hover:text-blue">
          ← {backLabel}
        </Link>
        <span className="mb-4.5 inline-block rounded-full bg-blue px-3.5 py-1.5 text-[.74rem] font-semibold tracking-[.16em] text-[#04181c] uppercase">
          {category}
        </span>
        <h1 className="text-[clamp(1.8rem,4.4vw,3.3rem)] leading-[1.28] font-bold tracking-[-.01em]">
          {title}
        </h1>
        {tag && (
          <div className="mt-3.5 text-[clamp(1rem,2vw,1.2rem)] font-light text-[#e6e9eb]">
            {tag}
          </div>
        )}
        {meta && <div className="mt-4.5 text-[.92rem] text-muted">{meta}</div>}
      </div>
    </section>
  );
}
