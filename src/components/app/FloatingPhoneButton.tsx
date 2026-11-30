"use client";

import { ArrowRight, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useGetContact } from "@/customHooks/useContact";
import { DEFAULT_CONTACT } from "@/lib/contact";

/** Click-to-call action paired with the globally mounted WhatsApp button. */
export function FloatingPhoneButton() {
  const pathname = usePathname();
  const { data: contactData } = useGetContact();

  if (pathname?.startsWith("/control-panel")) return null;

  const phone =
    contactData?.phones?.[0]?.value?.trim() ||
    DEFAULT_CONTACT.phones?.[0]?.value?.trim() ||
    "";
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;

  return (
    <a
      href={`tel:+${digits}`}
      aria-label="Call with Mobile Network"
      title="Call with Mobile Network"
      className="group fixed right-[calc(env(safe-area-inset-right,0px)+1rem)] bottom-[calc(env(safe-area-inset-bottom,0px)+4.75rem)] z-40 inline-flex items-center gap-2.5 sm:gap-3.5 bg-[#EFD5AB] hover:bg-[#e8cf95] text-[#4a2f1c] px-4 sm:px-5 py-2.5 sm:py-3 rounded-full shadow-[0_4px_20px_rgba(56,22,4,0.18)] hover:shadow-[0_8px_28px_rgba(56,22,4,0.28)] hover:-translate-y-1 active:translate-y-0 transition-all duration-300 border border-[#381604]/10 select-none sm:right-[calc(env(safe-area-inset-right,0px)+1.5rem)] sm:bottom-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
    >
      <span className="relative shrink-0 flex items-center justify-center">
        <Phone aria-hidden="true" className="size-5 sm:size-6 text-[#4a2f1c] shrink-0 transition-transform duration-300 group-hover:scale-110" />
      </span>
      <span
        aria-hidden="true"
        className="h-6 sm:h-7 inline-block w-px bg-[linear-gradient(180deg,rgba(121,87,69,0.12)_0%,#381604_46.63%,rgba(118,85,67,0.26)_100%)]"
      />
      <span className="font-serif text-sm sm:text-base font-semibold text-[#4a2f1c] tracking-wide whitespace-nowrap">
        Call with us
      </span>
      <ArrowRight
        aria-hidden="true"
        className="size-4 text-[#4a2f1c] transition-transform duration-300 group-hover:translate-x-1 shrink-0"
      />
    </a>
  );
}
