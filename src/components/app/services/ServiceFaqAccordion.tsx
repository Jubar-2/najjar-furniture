"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import Container from "@/components/utils/Container";
import type { ServiceFaq } from "@/lib/servicesData";
import { sanitizeRichText } from "@/lib/sanitizeRichText";

interface ServiceFaqAccordionProps {
  serviceTitle: string;
  faqs: ServiceFaq[];
}

export default function ServiceFaqAccordion({
  serviceTitle,
  faqs,
}: ServiceFaqAccordionProps) {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  if (!faqs || faqs.length === 0) {
    return null;
  }

  const toggleIndex = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  return (
    <section className="bg-white py-12 sm:py-16 md:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2ead9] px-3.5 py-1 text-xs font-semibold text-[#602100]">
              <HelpCircle className="size-3.5 text-[#c9a06a]" aria-hidden="true" />
              Helpful Answers
            </span>
            <h2
              className="mt-3 font-serif text-2xl font-bold tracking-tight text-[#602100] sm:text-3xl md:text-4xl"
              style={{ fontFamily: "var(--font-cormorant-upright)" }}
            >
              Frequently Asked Questions
            </h2>
            <span className="mx-auto mt-2.5 block h-0.75 w-14 rounded-full bg-[#602100]" />
            <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-[#3a2c22]/75 sm:text-sm">
              Common questions about timelines, materials, and planning for our {serviceTitle.toLowerCase()} service.
            </p>
          </div>

          <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndices.includes(index);
              const triggerId = `faq-trigger-${index}`;
              const panelId = `faq-panel-${index}`;

              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border transition-colors duration-200 ${
                    isOpen
                      ? "border-[#c9a06a]/60 bg-[#fdf6ee] shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
                      : "border-[#e5ded3] bg-[#fdf6ee]/50 hover:border-[#c9a06a]/40 hover:bg-[#fdf6ee]"
                  }`}
                >
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleIndex(index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#602100] rounded-2xl"
                    >
                      <span
                        className={`text-sm font-semibold leading-snug sm:text-base transition-colors ${
                          isOpen ? "text-[#602100]" : "text-[#2b1810]"
                        }`}
                      >
                        {faq.question}
                      </span>
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen
                            ? "bg-[#602100] text-[#f2ead9]"
                            : "bg-[#f2ead9] text-[#6b3f22]"
                        }`}
                      >
                        <ChevronDown
                          className={`size-4 transition-transform duration-300 ${
                            isOpen ? "rotate-180" : "rotate-0"
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#e5ded3]/70 px-5 pb-5 pt-3.5 text-xs leading-relaxed text-[#3a2c22]/85 sm:px-6 sm:pb-6 sm:text-sm">
                        <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(faq.answer) }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
