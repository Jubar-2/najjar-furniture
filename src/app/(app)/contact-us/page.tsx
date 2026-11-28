import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import PageBanner from "@/components/app/PageBanner";
import ContactHelpCategories from "@/components/app/contactUs/ContactHelpCategories";
import ContactFormPanel from "@/components/app/contactUs/Contactformpanel";
import ConnectChannels from "@/components/app/contactUs/Connectchannels";
import ContactCTA from "@/components/app/contactUs/Contactcta";
import Footer from "@/components/app/Footer";
import { getContactSection } from "./contact.server";
import { getPageMeta, buildMetadata } from "@/lib/getPageMeta";
import { getPageBanner } from "@/lib/getPageBanner";
import { CONTACT_QUERY_KEY } from "@/customHooks/useContact";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { getPublishedServiceBySlug, getPublishedServiceTitles } from "@/lib/serviceRepository";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata(await getPageMeta("contact"));
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; topic?: string }>;
}) {
  const [contact, banner, resolvedSearchParams, serviceOptions] = await Promise.all([
    getContactSection(),
    getPageBanner("contact"),
    searchParams,
    getPublishedServiceTitles().catch((error) => {
      console.error("Failed to load service options for contact form:", error);
      return [] as string[];
    }),
  ]);

  const matchedService =
    typeof resolvedSearchParams.service === "string"
      ? await getPublishedServiceBySlug(resolvedSearchParams.service).catch(() => null)
      : undefined;

  const initialTopic =
    matchedService?.title ||
    (typeof resolvedSearchParams.topic === "string"
      ? resolvedSearchParams.topic.trim()
      : "");

  const queryClient = new QueryClient();
  queryClient.setQueryData(CONTACT_QUERY_KEY, contact);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Contact Us", item: "/contact-us" },
        ]}
      />
      <main>
        <PageBanner
          imageSrc={banner?.image || "/images/contact-banner.jpg"}
          title={banner?.title || "Contact Us"}
          breadcrumb={[{ label: "Home", href: "/" }]}
        />

        <ContactHelpCategories topics={contact.topics} />
        <ContactFormPanel
          key={initialTopic || "default"}
          contact={contact}
          initialTopic={initialTopic}
          preselectedService={matchedService?.title}
          serviceOptions={serviceOptions}
        />
        <ConnectChannels socials={contact.socials} />
        <ContactCTA
          title={contact.cta?.title}
          subtitle={contact.cta?.subtitle}
          description={contact.cta?.description}
          ctaLabel={contact.cta?.ctaLabel}
          ctaHref={contact.cta?.ctaHref}
        />

        <Footer initialContact={contact} />
      </main>
    </HydrationBoundary>
  );
}
