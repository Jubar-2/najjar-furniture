import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageBanner from "@/components/app/PageBanner";
import Footer from "@/components/app/Footer";
import Container from "@/components/utils/Container";
import fallbackBanner from "@/assets/image/banner/banner.jpg";

export default function ServiceNotFound() {
  return (
    <main>
      <PageBanner
        imageSrc={fallbackBanner.src}
        imageAlt="Najjar Furniture handcrafted workshop"
        title="Service Not Found"
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
        ]}
      />

      <section className="bg-[#fdf6ee] py-16 sm:py-24">
        <Container>
          <div className="mx-auto max-w-xl rounded-2xl border border-[#6b3f22]/15 bg-white p-8 text-center shadow-[0_4px_20px_rgba(0,0,0,0.05)] sm:p-10">
            <span className="inline-block rounded-full bg-[#f2ead9] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#6b3f22]">
              404 · Unavailable Service
            </span>
            <h2
              className="mt-4 font-serif text-2xl font-bold text-[#602100] sm:text-3xl"
              style={{ fontFamily: "var(--font-cormorant-upright)" }}
            >
              We couldn’t find that service
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3a2c22]/80">
              The service link you followed may have moved or is no longer listed. Explore all of our craftsmanship services or reach out directly for bespoke assistance.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/services"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#602100] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4a1900] sm:w-auto"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to Services
              </Link>
              <Link
                href="/contact-us"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#6b3f22]/25 bg-[#fdf6ee] px-6 py-2.5 text-sm font-semibold text-[#6b3f22] transition-colors hover:border-[#c9a06a] hover:bg-[#f2ead9] sm:w-auto"
              >
                Contact Us
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <Footer />
    </main>
  );
}
