import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/utils/Container";

interface GetQuoteCTAProps {
  eyebrow?: string;
  heading?: string;
  description?: string;
  ctaLabel?: string;
  href?: string;
  sectionClassName?: string;
}

export default function GetQuoteCTA({
  eyebrow = "Let’s make it yours",
  heading = "Have a Project in Mind?",
  description = "Tell us what you have in mind. We’ll help you explore the right design, materials, and next steps for your space.",
  ctaLabel = "Get a Quote",
  href = "/contact-us",
  sectionClassName = "bg-[#fdf6ee] pb-12 sm:pb-16 md:pb-20",
}: GetQuoteCTAProps) {
  return (
    <section id="quote-cta" className={sectionClassName}>
      <Container>
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-[#2c160d] px-5 py-8 text-[#f2ead9] shadow-[0_12px_36px_rgba(44,22,13,0.12)] sm:rounded-3xl sm:px-8 sm:py-10 md:flex-row md:items-center md:justify-between md:gap-10 md:px-12 md:py-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c9a06a]">
              {eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
              {heading}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#f2ead9]/75 sm:text-base">
              {description}
            </p>
          </div>

          <Link
            href={href}
            className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#c9a06a] px-6 py-3 text-sm font-semibold text-[#2c160d] transition-all hover:-translate-y-0.5 hover:bg-[#d9b27f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2ead9] sm:w-auto sm:min-w-44"
          >
            {ctaLabel}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </Container>
    </section>
  );
}
