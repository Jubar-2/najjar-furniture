"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from "lucide-react";

type Announcement = { id: string; text: string; href: string };
type Settings = { enabled: boolean; messages: Announcement[]; speed: number; direction: "left" | "right" };
const defaults: Settings = { enabled: false, messages: [], speed: 35, direction: "left" };

export default function AnnouncementSettingsCard() {
  const [settings, setSettings] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/control-panel/announcements", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load announcement settings.");
        return result.data as Settings;
      })
      .then((data) => { if (active) setSettings({ ...defaults, ...data }); })
      .catch((error: unknown) => { if (active) setNotice(error instanceof Error ? error.message : "Could not load announcement settings."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const updateMessage = (index: number, key: "text" | "href", value: string) => {
    setSettings((current) => ({
      ...current,
      messages: current.messages.map((message, position) => position === index ? { ...message, [key]: value } : message),
    }));
  };

  const moveMessage = (index: number, offset: -1 | 1) => {
    setSettings((current) => {
      const target = index + offset;
      if (target < 0 || target >= current.messages.length) return current;
      const messages = [...current.messages];
      [messages[index], messages[target]] = [messages[target], messages[index]];
      return { ...current, messages };
    });
  };

  const save = async () => {
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch("/api/control-panel/announcements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not save announcement settings.");
      setNotice("Announcement settings saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save announcement settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">Header Announcements</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">Manage the messages shown in the slim announcement strip above the site navigation.</p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input type="checkbox" checked={settings.enabled} onChange={(event) => setSettings((current) => ({ ...current, enabled: event.target.checked }))} className="size-4 accent-[#602100]" />
          Enable marquee
        </label>
      </div>

      <div className="mt-5 space-y-3">
        {settings.messages.map((message, index) => (
          <article key={message.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_auto] md:items-end">
              <label className="block text-[11px] font-semibold text-slate-600">Announcement
                <input value={message.text} maxLength={180} onChange={(event) => updateMessage(index, "text", event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10" placeholder="A short message for visitors" />
              </label>
              <label className="block text-[11px] font-semibold text-slate-600">Optional link
                <input value={message.href} maxLength={500} onChange={(event) => updateMessage(index, "href", event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10" placeholder="/contact-us or https://…" />
              </label>
              <div className="flex items-center gap-1">
                <button type="button" aria-label={`Move announcement ${index + 1} up`} disabled={index === 0} onClick={() => moveMessage(index, -1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-amber-50 disabled:opacity-35"><ArrowUp className="size-4" /></button>
                <button type="button" aria-label={`Move announcement ${index + 1} down`} disabled={index === settings.messages.length - 1} onClick={() => moveMessage(index, 1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-amber-50 disabled:opacity-35"><ArrowDown className="size-4" /></button>
                <button type="button" aria-label={`Delete announcement ${index + 1}`} onClick={() => setSettings((current) => ({ ...current, messages: current.messages.filter((_, position) => position !== index) }))} className="rounded-lg border border-red-100 bg-white p-2 text-red-600 transition hover:bg-red-50"><Trash2 className="size-4" /></button>
              </div>
            </div>
          </article>
        ))}
        {!settings.messages.length && <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-xs text-slate-500">No announcements yet. Add a message to get started.</p>}
      </div>

      <div className="mt-4 flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-[11px] font-semibold text-slate-600">Speed · {settings.speed} px/s
            <input type="range" min={15} max={100} step={5} value={settings.speed} onChange={(event) => setSettings((current) => ({ ...current, speed: Number(event.target.value) }))} className="mt-2 block w-full accent-[#602100]" />
          </label>
          <label className="block text-[11px] font-semibold text-slate-600">Direction
            <select value={settings.direction} onChange={(event) => setSettings((current) => ({ ...current, direction: event.target.value as Settings["direction"] }))} className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900">
              <option value="left">Scroll left</option><option value="right">Scroll right</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {notice && <p role="status" className="text-xs text-slate-600">{notice}</p>}
          <button type="button" disabled={loading || saving} onClick={() => setSettings((current) => current.messages.length >= 12 ? current : ({ ...current, messages: [...current.messages, { id: crypto.randomUUID(), text: "", href: "" }] }))} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#602100]/20 px-4 py-2.5 text-xs font-semibold text-[#602100] transition hover:bg-amber-50 disabled:opacity-50">
            <Plus className="size-4" /> Add message
          </button>
          <button type="button" disabled={loading || saving} onClick={save} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#602100] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#461800] disabled:opacity-60">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}{saving ? "Saving…" : "Save announcements"}
          </button>
        </div>
      </div>
      {settings.messages.length >= 12 && <p className="mt-2 text-[11px] text-slate-500">Maximum of 12 announcement messages.</p>}
    </section>
  );
}
