import type { Metadata } from "next";
import PageBanner from "@/components/app/PageBanner";
import Footer from "@/components/app/Footer";
import ServicesGridClient from "@/components/app/services/ServicesGridClient";
import GetQuoteCTA from "@/components/app/services/GetQuoteCTA";
import servicesBanner from "@/assets/image/banner/banner.jpg";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, getPageMeta } from "@/lib/getPageMeta";
import { getPublishedServices } from "@/lib/serviceRepository";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata(await getPageMeta("services"));
}

export default async function ServicesPage() {
  let result = {
    services: [],
    pagination: { page: 1, limit: 9, total: 0, pageCount: 0 },
  } as Awaited<ReturnType<typeof getPublishedServices>>;
  try {
    result = await getPublishedServices({ page: 1, limit: 9 });
  } catch (error) {
    console.error("Failed to load public services:", error);
  }

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Services", item: "/services" },
        ]}
      />
      <main>
        <PageBanner
          imageSrc={servicesBanner.src}
          imageAlt="Crafted furniture in a warm wood interior"
          title="Our Services"
          breadcrumb={[{ label: "Home", href: "/" }]}
        />
        <ServicesGridClient
          initialServices={result.services}
          initialPageCount={result.pagination.pageCount}
          initialTotal={result.pagination.total}
        />
        <GetQuoteCTA />
        <Footer />
      </main>
    </>
  );
}
