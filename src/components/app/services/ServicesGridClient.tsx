"use client";

import { useEffect, useRef, useState } from "react";
import { BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react";
import Container from "@/components/utils/Container";
import ServiceCard from "./ServiceCard";
import type { ServiceRecord } from "@/schemas/service.schema";

const SERVICES_PER_PAGE = 9;

export default function ServicesGridClient({
  initialServices,
  initialPageCount,
  initialTotal,
}: {
  initialServices: ServiceRecord[];
  initialPageCount: number;
  initialTotal: number;
}) {
  const [services, setServices] = useState(initialServices);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCount, setPageCount] = useState(initialPageCount);
  const [total, setTotal] = useState(initialTotal);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const previousPageRef = useRef(currentPage);

  useEffect(() => {
    if (previousPageRef.current !== currentPage) {
      previousPageRef.current = currentPage;
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage]);

  async function changePage(page: number) {
    const targetPage = Math.min(pageCount, Math.max(1, page));
    if (targetPage === currentPage || isLoading) return;
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/services?page=${targetPage}&limit=${SERVICES_PER_PAGE}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load services.");
      setServices(result.data.services as ServiceRecord[]);
      setPageCount(result.data.pagination.pageCount as number);
      setTotal(result.data.pagination.total as number);
      setCurrentPage(targetPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load services.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section ref={sectionRef} className="bg-[#fdf6ee] py-12 sm:py-16 md:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#f2ead9] px-3 py-1 text-xs font-medium text-[#602100]">
            <BadgeCheck className="size-3.5 text-[#c9a06a]" aria-hidden="true" />
            Thoughtfully made, from first sketch to final fitting
          </span>
          <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[#3a2c22] sm:text-4xl">
            Made for the way you live
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#3a2c22]/75 sm:text-base">
            From a one-of-a-kind piece to a complete room, our team brings
            careful design and skilled furniture making together at every step.
          </p>
        </div>

        {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {services.length > 0 ? (
          <div aria-busy={isLoading} className={`mt-8 grid grid-cols-1 gap-5 transition-opacity sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 ${isLoading ? "opacity-60" : ""}`}>
            {services.map((service) => <ServiceCard key={service._id} service={service} />)}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-[#6b3f22]/20 bg-white/70 px-5 py-12 text-center sm:mt-10">
            <h3 className="font-serif text-xl font-semibold text-[#3a2c22]">Our services are being prepared</h3>
            <p className="mt-2 text-sm text-[#3a2c22]/70">Please contact us to discuss your furniture project.</p>
          </div>
        )}

        {pageCount > 1 && (
          <nav
            aria-label="Services pagination"
            className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:mt-10"
          >
            <button
              type="button"
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage === 1 || isLoading}
              className="inline-flex min-h-10 items-center gap-1 rounded-full border border-neutral-200 bg-white px-3.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#602100] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Previous
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => changePage(page)}
                    disabled={isLoading}
                    aria-label={`Go to services page ${page}`}
                    aria-current={currentPage === page ? "page" : undefined}
                    className={`flex size-10 items-center justify-center rounded-full text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#602100] ${
                      currentPage === page
                        ? "bg-[#602100] text-white shadow-sm shadow-amber-950/20"
                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage === pageCount || isLoading}
              className="inline-flex min-h-10 items-center gap-1 rounded-full border border-neutral-200 bg-white px-3.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#602100] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </nav>
        )}
        <p className="sr-only" aria-live="polite">{total} services available. Page {currentPage} of {pageCount}.</p>
      </Container>
    </section>
  );
}
