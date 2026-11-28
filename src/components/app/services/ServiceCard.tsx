import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ServiceItem } from "@/lib/servicesData";

interface ServiceCardProps {
  service: ServiceItem;
  ctaLabel?: string;
}

export default function ServiceCard({
  service,
  ctaLabel = "View Details",
}: ServiceCardProps) {
  return (
    <Link
      href={`/services/${service.slug}`}
      aria-label={`${ctaLabel} for ${service.title}`}
      className="group flex h-full min-h-97.5 flex-col overflow-hidden rounded-2xl border border-[#6b3f22]/10 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_28px_rgba(0,0,0,0.09)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#602100]"
    >
      <article className="flex flex-1 flex-col">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-[#f2ead9]">
          <Image
            src={service.image}
            alt={service.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <h3 className="text-lg font-semibold text-[#2b1810] sm:text-xl">
            {service.title}
          </h3>
          <p className="mt-2 flex-1 text-[13px] leading-relaxed text-[#3a2c22]/75 sm:text-[13.5px]">
            {service.shortDescription}
          </p>
          <span className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#6b3f22] transition-colors group-hover:text-[#a06b35]">
            {ctaLabel}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </div>
      </article>
    </Link>
  );
}
