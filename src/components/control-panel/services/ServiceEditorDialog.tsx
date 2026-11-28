"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ArrowDown, ArrowUp, Eye, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ImageUpload from "@/components/control-panel/pages/ImageUpload";
import TiptapEditor from "@/components/control-panel/pages/TiptapEditor";
import type { ServiceContent, ServiceRecord, ServiceSection } from "@/schemas/service.schema";

const ICON_OPTIONS = ["hammer", "ruler", "sparkles", "shield", "leaf", "palette", "layers", "truck", "clock", "award", "heart"];

function blankService(): ServiceContent {
  return {
    title: "", slug: "", shortDescription: "", mainDescription: "", badge: "",
    heroHeading: "", heroIntro: "", heroCtaText: "Get a Quote", image: "",
    imagePublicId: "", imageAlt: "", heroImage: "", heroImagePublicId: "",
    supportingImages: [], status: "DRAFT", displayOrder: 0, featured: false,
    editorial: {
      overviewHeading: "", overviewParagraphs: [], sections: [],
      highlightsHeading: "", highlights: [], benefitsHeading: "Benefits",
      benefits: [], featuresHeading: "Features", features: [], customSections: [],
      sectionOrder: ["overview", "sections", "highlights", "benefits", "features", "faqs"],
    },
    faqs: [],
    seo: { title: "", description: "", keywords: [], canonicalUrl: "", ogTitle: "", ogDescription: "", ogImage: "", ogImagePublicId: "" },
  };
}

function toSlug(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function setPath<T>(source: T, path: string, value: unknown): T {
  const copy = structuredClone(source) as Record<string, unknown>;
  const segments = path.split(".");
  let current: Record<string | number, unknown> = copy;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index];
    const key: string | number = /^\d+$/.test(segment) ? Number(segment) : segment;
    const nextSegment = segments[index + 1];
    if (current[key] == null) current[key] = /^\d+$/.test(nextSegment) ? [] : {};
    current = current[key] as Record<string | number, unknown>;
  }
  const last = segments[segments.length - 1];
  current[/^\d+$/.test(last) ? Number(last) : last] = value;
  return copy as T;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block min-w-0"><span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>{children}{hint && <span className="mt-1 block text-[11px] text-slate-500">{hint}</span>}</label>;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="border-b border-slate-200 pb-2 text-sm font-bold text-slate-800">{children}</h3>;
}

function NewSection(): ServiceSection {
  return { id: crypto.randomUUID(), heading: "", body: "", imagePosition: "right", layout: "split", bullets: [] };
}

interface Props {
  open: boolean;
  editing: ServiceRecord | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

export default function ServiceEditorDialog({ open, editing, onOpenChange, onSaved }: Props) {
  const router = useRouter();
  const initial = useMemo(() => editing ? structuredClone(editing) : blankService(), [editing]);
  const [content, setContent] = useState<ServiceContent>(initial);
  const [files, setFiles] = useState<Record<string, File>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(editing?.slug));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const dirty = JSON.stringify(content) !== JSON.stringify(initial) || Object.keys(files).length > 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(path: string, value: unknown) {
    setContent((previous) => setPath(previous, path, value));
  }

  function updateImage(fileKey: string, file: File | null, urlPath: string, idPath: string) {
    setFiles((current) => {
      const next = { ...current };
      if (file) next[fileKey] = file;
      else delete next[fileKey];
      return next;
    });
    setPreviews((current) => {
      const next = { ...current };
      if (file) next[fileKey] = URL.createObjectURL(file);
      else delete next[fileKey];
      return next;
    });
    const uploaded = Boolean(file);
    setContent((previous) => {
      const withUrl = setPath(previous, urlPath, uploaded ? `__SERVICE_UPLOAD_URL__:${fileKey}` : "");
      return setPath(withUrl, idPath, uploaded ? `__SERVICE_UPLOAD_ID__:${fileKey}` : "");
    });
  }

  function imagePreview(fileKey: string, storedUrl?: string) {
    const tokenKey = storedUrl?.match(/^__SERVICE_UPLOAD_URL__:(.+)$/)?.[1];
    return previews[tokenKey || fileKey] || (tokenKey ? "" : storedUrl || "");
  }

  function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return items;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  }

  function changeSectionOrder(index: number, direction: -1 | 1) {
    const next = moveItem(content.editorial.sectionOrder, index, direction);
    update("editorial.sectionOrder", next);
  }

  async function save(previewAfterSave = false) {
    setError("");
    setSuccess("");
    const previewWindow = previewAfterSave ? window.open("about:blank", "_blank") : null;
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("content", JSON.stringify(content));
      Object.entries(files).forEach(([key, file]) => formData.append(key, file));
      const url = editing?._id ? `/api/control-panel/services/${editing._id}` : "/api/control-panel/services";
      const response = editing?._id
        ? await axios.patch(url, formData)
        : await axios.post(url, formData);
      const saved = response.data.data as ServiceRecord;
      setSuccess("Service saved successfully.");
      setFiles({});
      onSaved();
      if (previewAfterSave) {
        const target = `/services/${saved.slug}?preview=1`;
        if (previewWindow) previewWindow.location.href = target;
        else router.push(target);
        onOpenChange(false);
      } else {
        onOpenChange(false);
      }
    } catch (err) {
      previewWindow?.close();
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message
        : err instanceof Error ? err.message : "Failed to save service.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  }

  function requestClose(nextOpen: boolean) {
    if (!nextOpen && dirty && !window.confirm("You have unsaved changes. Close without saving?")) return;
    onOpenChange(nextOpen);
  }

  const benefits = content.editorial.benefits;
  const features = content.editorial.features;
  const descriptionSections = content.editorial.sections;
  const customSections = content.editorial.customSections;

  function updateItems(path: "editorial.benefits" | "editorial.features", items: typeof benefits, index: number, key: "title" | "description" | "iconName", value: string | undefined) {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    update(path, next);
  }

  function renderItemEditor(path: "editorial.benefits" | "editorial.features", items: typeof benefits, headingPath: string, heading: string) {
    return <div className="space-y-4">
      <Field label={`${heading} section heading`}><Input value={content.editorial[path.endsWith("benefits") ? "benefitsHeading" : "featuresHeading"]} onChange={(event) => update(headingPath, event.target.value)} /></Field>
      {items.map((item, index) => <div key={`${path}-${index}`} className="grid gap-3 rounded-xl border border-slate-200 p-3 md:grid-cols-[1fr_1fr_150px_auto]">
        <Input aria-label={`${heading} ${index + 1} title`} placeholder="Item title" value={item.title} onChange={(event) => updateItems(path, items, index, "title", event.target.value)} />
        <Input aria-label={`${heading} ${index + 1} description`} placeholder="Short description" value={item.description} onChange={(event) => updateItems(path, items, index, "description", event.target.value)} />
        <select aria-label={`${heading} ${index + 1} icon`} value={item.iconName || ""} onChange={(event) => updateItems(path, items, index, "iconName", event.target.value || undefined)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">No icon</option>{ICON_OPTIONS.map((icon) => <option key={icon} value={icon}>{icon}</option>)}
        </select>
        <Button type="button" variant="outline" size="icon" aria-label={`Remove ${heading.toLowerCase()} ${index + 1}`} onClick={() => update(path, items.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="size-4" /></Button>
        <div className="md:col-span-4"><ImageUpload value={imagePreview(`${path}_${index}`, item.image?.src)} aspect="video" onChange={(file) => updateImage(`${path}_${index}`, file, `${path}.${index}.image.src`, `${path}.${index}.image.publicId`)} /></div>
      </div>)}
      <Button type="button" variant="outline" size="sm" onClick={() => update(path, [...items, { title: "", description: "" }])}><Plus className="mr-1 size-4" />Add {heading.slice(0, -1)}</Button>
    </div>;
  }

  return (
    <Dialog open={open} onOpenChange={requestClose}>
      <DialogContent className="max-h-[92vh] w-[96vw] max-w-6xl overflow-y-auto p-0">
        <DialogHeader className="sticky top-0 z-10 border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
          <DialogTitle>{editing ? `Edit ${editing.title}` : "Create Service"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-8 px-5 py-5 sm:px-7">
          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          {success && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>}

          <section className="space-y-4"><SectionTitle>Basic Information</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Service Title"><Input required value={content.title} onChange={(event) => { const title = event.target.value; update("title", title); if (!slugManuallyEdited) update("slug", toSlug(title)); }} /></Field>
              <Field label="Slug" hint="Lowercase letters, numbers, and hyphens only."><Input required value={content.slug} onChange={(event) => { setSlugManuallyEdited(true); update("slug", toSlug(event.target.value)); }} /></Field>
              <Field label="Short Description"><Textarea rows={3} value={content.shortDescription} onChange={(event) => update("shortDescription", event.target.value)} /></Field>
              <Field label="Status"><select value={content.status} onChange={(event) => update("status", event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="UNPUBLISHED">Unpublished</option></select></Field>
              <Field label="Display Order"><Input type="number" min={0} value={content.displayOrder} onChange={(event) => update("displayOrder", Math.max(0, Number(event.target.value) || 0))} /></Field>
              <label className="flex items-center gap-2 pt-6 text-sm font-medium text-slate-700"><input type="checkbox" checked={content.featured} onChange={(event) => update("featured", event.target.checked)} /> Featured service</label>
            </div>
          </section>

          <section className="space-y-4"><SectionTitle>Hero & Images</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Hero Heading"><Input value={content.heroHeading} onChange={(event) => update("heroHeading", event.target.value)} /></Field>
              <Field label="Hero Badge"><Input value={content.badge} onChange={(event) => update("badge", event.target.value)} /></Field>
              <Field label="Hero Introduction"><Textarea rows={3} value={content.heroIntro} onChange={(event) => update("heroIntro", event.target.value)} /></Field>
              <Field label="Hero CTA Text"><Input value={content.heroCtaText} onChange={(event) => update("heroCtaText", event.target.value)} /></Field>
              <Field label="Featured Image"><ImageUpload value={imagePreview("mainImage", content.image)} aspect="video" onChange={(file) => updateImage("mainImage", file, "image", "imagePublicId")} /></Field>
              <Field label="Hero Image (optional)"><ImageUpload value={imagePreview("heroImage", content.heroImage)} aspect="video" onChange={(file) => updateImage("heroImage", file, "heroImage", "heroImagePublicId")} /></Field>
              <Field label="Featured Image Alt Text"><Input value={content.imageAlt} onChange={(event) => update("imageAlt", event.target.value)} /></Field>
            </div>
            <div className="space-y-3"><h4 className="text-xs font-semibold text-slate-700">Additional Images / Gallery</h4>
              {content.supportingImages.map((image, index) => <div key={`gallery-${index}`} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                <ImageUpload value={imagePreview(`gallery_${index}`, image.src)} aspect="video" onChange={(file) => updateImage(`gallery_${index}`, file, `supportingImages.${index}.src`, `supportingImages.${index}.publicId`)} />
                <div className="space-y-2"><Input placeholder="Image alt text" value={image.alt} onChange={(event) => update(`supportingImages.${index}.alt`, event.target.value)} /><Input placeholder="Caption (optional)" value={image.caption} onChange={(event) => update(`supportingImages.${index}.caption`, event.target.value)} /><Button type="button" variant="outline" size="sm" onClick={() => update("supportingImages", content.supportingImages.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="mr-1 size-4" />Remove image</Button></div>
              </div>)}
              <Button type="button" variant="outline" size="sm" onClick={() => update("supportingImages", [...content.supportingImages, { src: "", publicId: "", alt: "", caption: "" }])}><Plus className="mr-1 size-4" />Add image</Button>
            </div>
          </section>

          <section className="space-y-4"><SectionTitle>Description & Content Sections</SectionTitle>
            <Field label="Main Description (rich text)"><TiptapEditor content={content.mainDescription} onChange={(html) => update("mainDescription", html)} minHeight="min-h-[160px]" /></Field>
            <Field label="Overview Heading"><Input value={content.editorial.overviewHeading} onChange={(event) => update("editorial.overviewHeading", event.target.value)} /></Field>
            <Field label="Overview paragraphs (one per line)"><Textarea rows={4} value={content.editorial.overviewParagraphs.join("\n")} onChange={(event) => update("editorial.overviewParagraphs", event.target.value.split("\n"))} /></Field>
            <div className="space-y-3"><h4 className="text-xs font-semibold text-slate-700">Description Blocks</h4>
              {descriptionSections.map((section, index) => <div key={section.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-700">Content block {index + 1}</span><div className="flex gap-1"><Button type="button" variant="outline" size="icon" aria-label="Move block up" disabled={!index} onClick={() => update("editorial.sections", moveItem(descriptionSections, index, -1))}><ArrowUp className="size-4" /></Button><Button type="button" variant="outline" size="icon" aria-label="Move block down" disabled={index === descriptionSections.length - 1} onClick={() => update("editorial.sections", moveItem(descriptionSections, index, 1))}><ArrowDown className="size-4" /></Button><Button type="button" variant="outline" size="icon" aria-label="Remove block" onClick={() => update("editorial.sections", descriptionSections.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="size-4" /></Button></div></div>
                <Input placeholder="Block heading" value={section.heading} onChange={(event) => update(`editorial.sections.${index}.heading`, event.target.value)} />
                <TiptapEditor content={section.body} onChange={(html) => update(`editorial.sections.${index}.body`, html)} minHeight="min-h-[120px]" />
                <div className="grid gap-3 sm:grid-cols-2"><select value={section.layout} onChange={(event) => update(`editorial.sections.${index}.layout`, event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="split">Image and text</option><option value="stacked">Stacked</option><option value="text">Text only</option></select><select value={section.imagePosition} onChange={(event) => update(`editorial.sections.${index}.imagePosition`, event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="left">Image left</option><option value="right">Image right</option></select></div>
                <ImageUpload value={imagePreview(`description_${index}`, section.image?.src)} aspect="video" onChange={(file) => updateImage(`description_${index}`, file, `editorial.sections.${index}.image.src`, `editorial.sections.${index}.image.publicId`)} />
                <Field label="Bullet points (one per line)"><Textarea rows={3} value={section.bullets.join("\n")} onChange={(event) => update(`editorial.sections.${index}.bullets`, event.target.value.split("\n"))} /></Field>
              </div>)}
              <Button type="button" variant="outline" size="sm" onClick={() => update("editorial.sections", [...descriptionSections, NewSection()])}><Plus className="mr-1 size-4" />Add description block</Button>
            </div>
          </section>

          <section className="space-y-4"><SectionTitle>Benefits & Features</SectionTitle>
            {renderItemEditor("editorial.benefits", benefits, "editorial.benefitsHeading", "Benefits")}
            {renderItemEditor("editorial.features", features, "editorial.featuresHeading", "Features")}
            <Field label="Highlights heading"><Input value={content.editorial.highlightsHeading} onChange={(event) => update("editorial.highlightsHeading", event.target.value)} /></Field>
            <Field label="Highlights (one per line)"><Textarea rows={4} value={content.editorial.highlights.join("\n")} onChange={(event) => update("editorial.highlights", event.target.value.split("\n"))} /></Field>
          </section>

          <section className="space-y-4"><SectionTitle>Custom Sections</SectionTitle>
            {customSections.map((section, index) => <div key={section.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-700">Custom section {index + 1}</span><div className="flex gap-1"><Button type="button" variant="outline" size="icon" aria-label="Move custom section up" disabled={!index} onClick={() => update("editorial.customSections", moveItem(customSections, index, -1))}><ArrowUp className="size-4" /></Button><Button type="button" variant="outline" size="icon" aria-label="Move custom section down" disabled={index === customSections.length - 1} onClick={() => update("editorial.customSections", moveItem(customSections, index, 1))}><ArrowDown className="size-4" /></Button><Button type="button" variant="outline" size="icon" aria-label="Remove custom section" onClick={() => { update("editorial.customSections", customSections.filter((_, itemIndex) => itemIndex !== index)); update("editorial.sectionOrder", content.editorial.sectionOrder.filter((key) => key !== `custom:${section.id}`)); }}><Trash2 className="size-4" /></Button></div></div>
              <Input placeholder="Section heading" value={section.heading} onChange={(event) => update(`editorial.customSections.${index}.heading`, event.target.value)} />
              <TiptapEditor content={section.body} onChange={(html) => update(`editorial.customSections.${index}.body`, html)} minHeight="min-h-[140px]" />
              <div className="grid gap-3 sm:grid-cols-2"><select value={section.layout} onChange={(event) => update(`editorial.customSections.${index}.layout`, event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="split">Image and text</option><option value="stacked">Stacked</option><option value="text">Text only</option></select><select value={section.imagePosition} onChange={(event) => update(`editorial.customSections.${index}.imagePosition`, event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="left">Image left</option><option value="right">Image right</option></select></div>
              <ImageUpload value={imagePreview(`custom_${index}`, section.image?.src)} aspect="video" onChange={(file) => updateImage(`custom_${index}`, file, `editorial.customSections.${index}.image.src`, `editorial.customSections.${index}.image.publicId`)} />
              <Field label="Bullets (one per line)"><Textarea rows={3} value={section.bullets.join("\n")} onChange={(event) => update(`editorial.customSections.${index}.bullets`, event.target.value.split("\n"))} /></Field>
            </div>)}
            <Button type="button" variant="outline" size="sm" onClick={() => { const section = NewSection(); update("editorial.customSections", [...customSections, section]); const next = [...content.editorial.sectionOrder]; const faqIndex = next.indexOf("faqs"); next.splice(faqIndex < 0 ? next.length : faqIndex, 0, `custom:${section.id}`); update("editorial.sectionOrder", next); }}><Plus className="mr-1 size-4" />Add custom section</Button>
          </section>

          <section className="space-y-4"><SectionTitle>Page Section Order</SectionTitle>
            <p className="text-xs text-slate-500">Use the arrows to set the order of populated sections on the public detail page.</p>
            <div className="space-y-2">{content.editorial.sectionOrder.map((key, index) => <div key={`${key}-${index}`} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"><span>{key.startsWith("custom:") ? customSections.find((section) => `custom:${section.id}` === key)?.heading || "Custom section" : ({ overview: "Description", sections: "Description blocks", highlights: "Highlights", benefits: "Benefits", features: "Features", faqs: "FAQs" }[key] || key)}</span><div className="flex gap-1"><Button type="button" variant="outline" size="icon" aria-label={`Move ${key} up`} disabled={!index} onClick={() => changeSectionOrder(index, -1)}><ArrowUp className="size-4" /></Button><Button type="button" variant="outline" size="icon" aria-label={`Move ${key} down`} disabled={index === content.editorial.sectionOrder.length - 1} onClick={() => changeSectionOrder(index, 1)}><ArrowDown className="size-4" /></Button></div></div>)}</div>
          </section>

          <section className="space-y-4"><SectionTitle>Frequently Asked Questions</SectionTitle>
            {content.faqs.map((faq, index) => <div key={`faq-${index}`} className="space-y-3 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-700">Question {index + 1}</span><div className="flex gap-1"><Button type="button" variant="outline" size="icon" aria-label="Move FAQ up" disabled={!index} onClick={() => update("faqs", moveItem(content.faqs, index, -1))}><ArrowUp className="size-4" /></Button><Button type="button" variant="outline" size="icon" aria-label="Move FAQ down" disabled={index === content.faqs.length - 1} onClick={() => update("faqs", moveItem(content.faqs, index, 1))}><ArrowDown className="size-4" /></Button><Button type="button" variant="outline" size="icon" aria-label="Remove FAQ" onClick={() => update("faqs", content.faqs.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="size-4" /></Button></div></div>
              <Input placeholder="Question" value={faq.question} onChange={(event) => update(`faqs.${index}.question`, event.target.value)} />
              <TiptapEditor content={faq.answer} onChange={(html) => update(`faqs.${index}.answer`, html)} minHeight="min-h-[110px]" />
            </div>)}
            <Button type="button" variant="outline" size="sm" onClick={() => update("faqs", [...content.faqs, { question: "", answer: "" }])}><Plus className="mr-1 size-4" />Add FAQ</Button>
          </section>

          <section className="space-y-4"><SectionTitle>SEO Settings</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Meta Title"><Input value={content.seo.title} onChange={(event) => update("seo.title", event.target.value)} /></Field>
              <Field label="Canonical URL"><Input type="url" placeholder="https://..." value={content.seo.canonicalUrl} onChange={(event) => update("seo.canonicalUrl", event.target.value)} /></Field>
              <Field label="Meta Description"><Textarea rows={3} value={content.seo.description} onChange={(event) => update("seo.description", event.target.value)} /></Field>
              <Field label="Meta Keywords (comma separated)"><Input value={content.seo.keywords.join(", ")} onChange={(event) => update("seo.keywords", event.target.value.split(",").map((word) => word.trim()).filter(Boolean))} /></Field>
              <Field label="Open Graph Title"><Input value={content.seo.ogTitle} onChange={(event) => update("seo.ogTitle", event.target.value)} /></Field>
              <Field label="Open Graph Description"><Textarea rows={3} value={content.seo.ogDescription} onChange={(event) => update("seo.ogDescription", event.target.value)} /></Field>
              <Field label="Open Graph Image"><ImageUpload value={imagePreview("seoOgImage", content.seo.ogImage)} aspect="video" onChange={(file) => updateImage("seoOgImage", file, "seo.ogImage", "seo.ogImagePublicId")} /></Field>
            </div>
          </section>
        </div>

        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
          <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => save(true)} disabled={isSaving}><Eye className="mr-2 size-4" />Save & Preview</Button></div>
          <div className="ml-auto flex gap-2"><Button type="button" variant="outline" onClick={() => requestClose(false)}>Cancel</Button><Button type="button" onClick={() => save()} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}Save Service</Button></div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
