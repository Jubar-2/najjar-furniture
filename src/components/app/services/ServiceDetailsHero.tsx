import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import Header from "@/components/app/Header";
import Container from "@/components/utils/Container";
import type { ServiceItem } from "@/lib/servicesData";

interface ServiceDetailsHeroProps {
  service: ServiceItem;
}

export default function ServiceDetailsHero({ service }: ServiceDetailsHeroProps) {
  const heroImage = service.heroImage || service.image;
  const heroTitle = service.heroHeading || service.title;
  return (
    <section className="relative w-full bg-[#0f0b08] flex flex-col justify-center">
      {/* Subtle darkened backdrop for depth without competing with foreground photo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Image
          src={heroImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-20 scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-linear-to-br from-[#0f0b08]/95 via-[#0f0b08]/90 to-[#2c160d]/85" />
      </div>

      <Header />

      <Container>
        <div className="relative z-10 pt-26 pb-12 sm:pt-32 sm:pb-16 md:pt-36 md:pb-20">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left column: Breadcrumb, title, intro, actions */}
            <div className="lg:col-span-6 space-y-5">
              {/* Breadcrumb navigation */}
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] text-[#f2ead9]/75"
              >
                <Link
                  href="/"
                  className="transition-colors hover:text-[#f2ead9]"
                >
                  Home
                </Link>
                <ChevronRight
                  className="size-3.5 text-[#f2ead9]/45 shrink-0"
                  aria-hidden="true"
                />
                <Link
                  href="/services"
                  className="transition-colors hover:text-[#f2ead9]"
                >
                  Services
                </Link>
                <ChevronRight
                  className="size-3.5 text-[#f2ead9]/45 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-medium text-[#c9a06a]" aria-current="page">
                  {heroTitle}
                </span>
              </nav>

              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c9a06a]/30 bg-[#c9a06a]/15 px-3.5 py-1 text-xs font-medium text-[#c9a06a]">
                <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{service.badge || "Najjar Furniture"}</span>
              </div>

              {/* Service Title */}
              <div>
                <h1
                  className="font-serif text-3xl font-bold tracking-tight text-[#f2ead9] sm:text-4xl md:text-5xl lg:text-[54px] lg:leading-[1.08]"
                  style={{ fontFamily: "var(--font-cormorant-upright)" }}
                >
                  {heroTitle}
                </h1>
                <span className="mt-3 block h-0.75 w-16 rounded-full bg-[#c9a06a]" />
              </div>

              {/* Short introductory description */}
              <p className="max-w-xl text-sm leading-relaxed text-[#f2ead9]/85 sm:text-base md:text-[17px]">
                {service.heroIntro || service.shortDescription}
              </p>

              {/* Hero Actions */}
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href={`/contact-us?service=${service.slug}#contact-form`}
                  className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#c9a06a] px-6 py-3 text-sm font-semibold text-[#2c160d] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#d9b27f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2ead9]"
                >
                  <span>{service.heroCtaText || "Get a Quote"}</span>
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>

                <a
                  href="#service-details"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#f2ead9]/25 bg-white/5 px-6 py-3 text-sm font-medium text-[#f2ead9] transition-colors hover:border-[#c9a06a]/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9a06a]"
                >
                  Explore Details
                </a>
              </div>
            </div>

            {/* Right column: Main Service Image Showcase */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-[#c9a06a]/25 bg-[#2c160d] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                <Image
                  src={heroImage}
                  alt={service.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl sm:rounded-3xl" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
