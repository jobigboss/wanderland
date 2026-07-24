import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SimpleHeader from "@/components/SimpleHeader";
import SimpleFooter from "@/components/SimpleFooter";
import PageHero from "@/components/PageHero";
import CtaBanner from "@/components/CtaBanner";
import Callout from "@/components/Callout";
import MoreArticles from "@/components/MoreArticles";
import { ARTICLES, getArticleBySlug, getOtherArticles } from "@/lib/articles";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  return {
    title: `${article.title} | Wanderland Organizer`,
    description: article.description,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <>
      <SimpleHeader />
      <PageHero
        category={article.category}
        title={article.title}
        meta="โดย Wanderland Organizer · บทความ"
        backHref="/#blog"
        backLabel="กลับไปหน้าบทความ"
        bgImage={article.bgImage}
        bgPosition="center 22%"
        minHeight="clamp(420px,66vh,640px)"
        variant="article"
      />

      <article className="mx-auto max-w-[780px] px-7 pt-16 pb-10">
        {article.paragraphs.map((paragraph, i) => (
          <p key={i} className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
            {paragraph}
          </p>
        ))}
        <Callout>{article.callout}</Callout>
      </article>

      <MoreArticles
        items={getOtherArticles(article.slug).map((a) => ({
          href: `/articles/${a.slug}`,
          title: a.title,
        }))}
      />

      <CtaBanner />
      <SimpleFooter />
    </>
  );
}
