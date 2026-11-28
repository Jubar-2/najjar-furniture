import Image from "next/image";
import {
  Award, BadgeCheck, CheckCircle2, Clock, Hammer, Heart, Layers, Leaf,
  Palette, Ruler, ShieldCheck, Sparkles, Truck,
} from "lucide-react";
import Container from "@/components/utils/Container";
import ServiceFaqAccordion from "@/components/app/services/ServiceFaqAccordion";
import type { ServiceBenefit, ServiceItem } from "@/lib/servicesData";
import { sanitizeRichText } from "@/lib/sanitizeRichText";

function BenefitIcon({ name }: { name?: ServiceBenefit["iconName"] }) {
  const className = "size-6";
  switch (name) {
    case "hammer": return <Hammer className={className} aria-hidden="true" />;
    case "ruler": return <Ruler className={className} aria-hidden="true" />;
    case "sparkles": return <Sparkles className={className} aria-hidden="true" />;
    case "shield": return <ShieldCheck className={className} aria-hidden="true" />;
    case "leaf": return <Leaf className={className} aria-hidden="true" />;
    case "palette": return <Palette className={className} aria-hidden="true" />;
    case "layers": return <Layers className={className} aria-hidden="true" />;
    case "truck": return <Truck className={className} aria-hidden="true" />;
    case "clock": return <Clock className={className} aria-hidden="true" />;
    case "award": return <Award className={className} aria-hidden="true" />;
    case "heart": return <Heart className={className} aria-hidden="true" />;
    default: return <BadgeCheck className={className} aria-hidden="true" />;
  }
}

function RichText({ html }: { html: string }) {
  if (!html.trim()) return null;
  return <div className="prose prose-neutral max-w-none text-sm leading-relaxed text-[#3a2c22]/85 sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichText(html) }} />;
}

export default function ServiceEditorialContent({ service }: { service: ServiceItem }) {
  const { editorial } = service;
  const customSections = editorial.customSections ?? [];
  const defaultOrder = ["overview", "sections", "highlights", "benefits", "features", ...customSections.map((section) => `custom:${section.id}`), "faqs"];
  const order = [...new Set([...(editorial.sectionOrder ?? []), ...defaultOrder])];

  const renderOverview = () => {
    const paragraphs = editorial.overviewParagraphs.filter(Boolean);
    const hasContent = service.mainDescription || paragraphs.length || editorial.overviewHeading || service.supportingImages.length;
    if (!hasContent) return null;
    return (
      <div key="overview" className="space-y-5">
        {editorial.overviewHeading && <h2 className="font-serif text-2xl font-bold text-[#602100] sm:text-3xl">{editorial.overviewHeading}</h2>}
        {service.mainDescription ? <RichText html={service.mainDescription} /> : paragraphs.map((paragraph, index) => <p key={index} className="text-sm leading-relaxed text-[#3a2c22]/85 sm:text-base">{paragraph}</p>)}
        {service.supportingImages.length > 0 && (
          <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2">
            {service.supportingImages.map((image, index) => (
              <figure key={`${image.src}-${index}`} className="overflow-hidden rounded-2xl border border-[#6b3f22]/10 bg-[#fdf6ee]">
                <div className="relative aspect-[16/10] bg-[#f2ead9]">
                  <Image src={image.src} alt={image.alt} fill sizes="(max-width: 640px) 100vw, 40vw" className="object-cover" />
                </div>
                {image.caption && <figcaption className="px-4 py-3 text-xs leading-relaxed text-[#3a2c22]/80">{image.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderSections = () => editorial.sections.length ? (
    <div key="sections" className="space-y-7">
      {editorial.sections.map((section) => {
        const showImage = section.layout !== "text" && Boolean(section.image?.src);
        const image = showImage && (
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#f2ead9]"><Image src={section.image!.src} alt={section.image!.alt} fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" /></div>
        );
        const text = <div className="space-y-3">
            {section.heading && <h2 className="font-serif text-xl font-bold text-[#602100] sm:text-2xl">{section.heading}</h2>}
            <RichText html={section.body} />
            {section.bullets.length > 0 && <ul className="space-y-2">{section.bullets.map((bullet, index) => <li key={`${bullet}-${index}`} className="flex gap-2 text-sm text-[#3a2c22]/85"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#6b3f22]" />{bullet}</li>)}</ul>}
          </div>;
        const isSplit = section.layout === "split" && showImage;
        const imageFirst = section.imagePosition === "left";
        return <article key={section.id || section.heading} className={`grid items-center gap-5 ${isSplit ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
          {showImage && imageFirst && image}
          {text}
          {showImage && !imageFirst && image}
        </article>;
      })}
    </div>
  ) : null;

  const renderHighlights = () => editorial.highlights.length ? (
    <div key="highlights" className="rounded-2xl border border-[#6b3f22]/12 bg-[#fdf6ee] p-5 sm:p-7">
      {editorial.highlightsHeading && <h2 className="font-serif text-xl font-bold text-[#602100] sm:text-2xl">{editorial.highlightsHeading}</h2>}
      <ul className="mt-4 space-y-3">{editorial.highlights.map((item, index) => <li key={`${item}-${index}`} className="flex items-start gap-3 text-sm leading-relaxed text-[#3a2c22]/85"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#6b3f22]" />{item}</li>)}</ul>
    </div>
  ) : null;

  const renderItems = (key: "benefits" | "features") => {
    const items = editorial[key];
    const heading = editorial[key === "benefits" ? "benefitsHeading" : "featuresHeading"];
    return items.length ? (
      <section key={key}>
        {heading && <h2 className="mb-5 text-center font-serif text-2xl font-bold text-[#6b3f22] sm:text-3xl">{heading}</h2>}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => (
            <article key={`${item.title}-${index}`} className="flex flex-col items-center rounded-2xl border border-[#6b3f22]/10 bg-white p-5 text-center shadow-[0_4px_20px_rgba(0,0,0,0.05)] sm:p-6">
              {item.image?.src ? <div className="relative size-12 overflow-hidden rounded-full"><Image src={item.image.src} alt={item.image.alt} fill sizes="48px" className="object-cover" /></div> : <span className="flex size-12 items-center justify-center rounded-full bg-[#f2ead9] text-[#6b3f22]"><BenefitIcon name={item.iconName} /></span>}
              {item.title && <h3 className="mt-4 text-base font-semibold text-[#2b1810]">{item.title}</h3>}
              {item.description && <p className="mt-2 text-xs leading-relaxed text-[#3a2c22]/75 sm:text-[13px]">{item.description}</p>}
            </article>
          ))}
        </div>
      </section>
    ) : null;
  };

  const renderCustomSection = (id: string) => {
    const section = customSections.find((entry) => `custom:${entry.id}` === id);
    if (!section) return null;
    const showImage = section.layout !== "text" && Boolean(section.image?.src);
    const image = showImage && <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#f2ead9]"><Image src={section.image!.src} alt={section.image!.alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>;
    const text = <div className="space-y-4">
      {section.heading && <h2 className="font-serif text-2xl font-bold text-[#602100] sm:text-3xl">{section.heading}</h2>}
      <RichText html={section.body} />
      {section.bullets.length > 0 && <ul className="space-y-2">{section.bullets.map((bullet, index) => <li key={`${bullet}-${index}`} className="flex gap-2 text-sm text-[#3a2c22]/85"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#6b3f22]" />{bullet}</li>)}</ul>}
    </div>;
    if (!showImage) return <article key={id}>{text}</article>;
    if (section.layout === "split") return <article key={id} className="grid items-center gap-6 md:grid-cols-2">{section.imagePosition === "left" ? <>{image}{text}</> : <>{text}{image}</>}</article>;
    return <article key={id} className="space-y-5">{image}{text}</article>;
  };

  const nodes: Record<string, React.ReactNode> = {
    overview: renderOverview(),
    sections: renderSections(),
    highlights: renderHighlights(),
    benefits: renderItems("benefits"),
    features: renderItems("features"),
    faqs: <ServiceFaqAccordion key="faqs" serviceTitle={service.title} faqs={service.faqs} />,
  };
  customSections.forEach((section) => { nodes[`custom:${section.id}`] = renderCustomSection(`custom:${section.id}`); });
  const content = order.map((key) => nodes[key]).filter(Boolean);

  if (content.length === 0) return null;

  return (
    <section id="service-details" className="bg-white py-12 sm:py-16 md:py-20">
      <Container><div className="mx-auto max-w-5xl space-y-12 sm:space-y-16">{content}</div></Container>
    </section>
  );
}
