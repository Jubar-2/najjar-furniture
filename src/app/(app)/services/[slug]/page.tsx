import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import Footer from "@/components/app/Footer";
import ServiceDetailsHero from "@/components/app/services/ServiceDetailsHero";
import ServiceEditorialContent from "@/components/app/services/ServiceEditorialContent";
import GetQuoteCTA from "@/components/app/services/GetQuoteCTA";
import OtherServicesSection from "@/components/app/services/OtherServicesSection";
import { BreadcrumbJsonLd, FaqJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, getGoogleVerificationCode } from "@/lib/getPageMeta";
import { SITE_NAME } from "@/lib/sitePages";
import { authOptions } from "@/lib/auth";
import { getRelatedServices, getServiceBySlug } from "@/lib/serviceRepository";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

async function canPreview(preview: string | undefined) {
  return preview === "1" && Boolean((await getServerSession(authOptions))?.user);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const preview = await canPreview(query.preview);
  const service = await getServiceBySlug(slug, preview);

  if (!service) {
    return {
      title: `Service Not Found – ${SITE_NAME}`,
      robots: { index: false, follow: false },
    };
  }

  const googleSiteVerification = await getGoogleVerificationCode();
  const route = `/services/${service.slug}`;
  const metadata = buildMetadata({
    title: service.seo.title || service.title,
    description: service.seo.description || service.shortDescription,
    keywords: service.seo.keywords.join(", "),
    ogImage: service.seo.ogImage || service.image,
    author: SITE_NAME,
    pageName: `services-${service.slug}`,
    route,
    canonicalUrl: service.seo.canonicalUrl || undefined,
    googleSiteVerification: googleSiteVerification || undefined,
  });

  const socialTitle = service.seo.ogTitle || service.seo.title || service.title;
  const socialDescription = service.seo.ogDescription || service.seo.description || service.shortDescription;
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, title: socialTitle, description: socialDescription },
    twitter: { ...metadata.twitter, title: socialTitle, description: socialDescription },
    ...(preview ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function ServiceDetailsPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const preview = await canPreview(query.preview);
  const service = await getServiceBySlug(slug, preview);
  if (!service) notFound();

  const otherServices = await getRelatedServices(service.slug, 3).catch((error) => {
    console.error("Failed to load related services:", error);
    return [];
  });

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Services", item: "/services" },
          { name: service.title, item: `/services/${service.slug}` },
        ]}
      />
      <ServiceJsonLd
        title={service.title}
        description={service.seo.description || service.shortDescription}
        slug={service.slug}
        imageUrl={service.seo.ogImage || service.image}
      />
      <FaqJsonLd faqs={service.faqs} />

      <main className="overflow-x-clip">
        {preview && (
          <div className="fixed left-1/2 top-3 z-50 -translate-x-1/2 rounded-full bg-[#c9a06a] px-4 py-2 text-xs font-bold text-[#2c160d] shadow-lg">
            Admin preview · {service.status}
          </div>
        )}
        <ServiceDetailsHero service={service} />
        <ServiceEditorialContent service={service} />
        <GetQuoteCTA
          eyebrow="Start Your Project"
          heading="Interested in This Service?"
          description="Tell us about your project and let us help you find the right solution."
          ctaLabel={service.heroCtaText || "Get a Quote"}
          href={`/contact-us?service=${encodeURIComponent(service.slug)}#contact-form`}
          sectionClassName="bg-white py-12 sm:py-16"
        />
        <OtherServicesSection services={otherServices} />
        <Footer />
      </main>
    </>
  );
}
