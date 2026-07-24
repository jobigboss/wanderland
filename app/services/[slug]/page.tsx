import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SimpleHeader from "@/components/SimpleHeader";
import SimpleFooter from "@/components/SimpleFooter";
import PageHero from "@/components/PageHero";
import CtaBanner from "@/components/CtaBanner";
import SvcList from "@/components/SvcList";
import Callout from "@/components/Callout";
import { SERVICES, getServiceBySlug } from "@/lib/services";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return {
    title: `${service.title} | Wanderland Organizer`,
    description: service.description,
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  return (
    <>
      <SimpleHeader />
      <PageHero
        category="Services"
        title={service.title}
        tag={service.tag}
        backHref="/#services"
        backLabel="กลับไปหน้าบริการ"
        bgImage={service.bgImage}
        bgPosition="center 30%"
      />

      <article className="mx-auto max-w-[960px] px-7 pt-16 pb-7.5">
        {service.intro.map((paragraph, i) => (
          <p key={i} className="mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">
            {paragraph}
          </p>
        ))}

        <h2 className="mt-8.5 mb-4.5 text-[1.5rem] font-semibold">บริการของเรา</h2>
        <SvcList items={service.serviceList} />

        {service.outro && (
          <p className="mt-8.5 mb-[1.5em] text-[1.16rem] leading-[2] font-light text-[#d8dcdf]">{service.outro}</p>
        )}

        <Callout variant="centered">{service.callout}</Callout>
      </article>

      <CtaBanner />
      <SimpleFooter />
    </>
  );
}
