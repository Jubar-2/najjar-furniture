import type { Metadata } from "next";
import { getGoogleVerificationCode } from "@/lib/getPageMeta";
import { getBaseUrl } from "@/lib/siteUrl";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { CONTACT_QUERY_KEY } from "@/customHooks/useContact";
import { getContactSection } from "@/lib/contactSettings.server";

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = getBaseUrl();
  const verificationCode = await getGoogleVerificationCode();

  return {
    metadataBase: new URL(baseUrl),
    ...(verificationCode ? { verification: { google: verificationCode } } : {}),
  };
}

export default async function PublicAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const contact = await getContactSection();
  const queryClient = new QueryClient();
  queryClient.setQueryData(CONTACT_QUERY_KEY, contact);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {children}
    </HydrationBoundary>
  );
}
