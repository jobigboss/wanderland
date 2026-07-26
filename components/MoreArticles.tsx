import Link from "next/link";

type MoreArticlesProps = {
  items: { href: string; title: string }[];
};

export default function MoreArticles({ items }: MoreArticlesProps) {
  return (
    <section className="mx-auto mt-5 max-w-[780px] border-t border-line px-7 pt-9">
      <h2 className="mb-4.5 text-[.8rem] font-medium tracking-[.18em] text-muted uppercase">
        อ่านบทความอื่น
      </h2>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="block border-b border-line py-3.5 text-[1.02rem] text-[#dfe3e6] transition-all hover:pl-2 hover:text-blue"
        >
          {item.title}
        </Link>
      ))}
    </section>
  );
}
