import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/utils/Container";
import ServiceCard from "./ServiceCard";
import type { ServiceItem } from "@/lib/servicesData";

interface OtherServicesSectionProps {
  services: ServiceItem[];
}

export default function OtherServicesSection({
  services,
}: OtherServicesSectionProps) {
  if (!services || services.length === 0) {
    return null;
  }

  return (
    <section className="bg-[#fdf6ee] py-12 sm:py-16 md:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-[#f2ead9] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#602100]">
              Explore More
            </span>
            <h2
              className="mt-3 font-serif text-2xl font-bold tracking-tight text-[#3a2c22] sm:text-3xl md:text-4xl"
              style={{ fontFamily: "var(--font-cormorant-upright)" }}
            >
              Other Services
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#3a2c22]/75 sm:text-sm">
              Discover complementary craftsmanship, design, and installation services for your space.
            </p>
          </div>

          <Link
            href="/services"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#6b3f22] transition-colors hover:text-[#a06b35]"
          >
            <span>View All Services</span>
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
      </Container>
    </section>
  );
}
