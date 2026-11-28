"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";

type Announcement = { id: string; text: string; href?: string };
type AnnouncementFeed = { enabled: boolean; messages: Announcement[]; speed: number; direction: "left" | "right" };

export default function AnnouncementMarquee() {
  const [feed, setFeed] = useState<AnnouncementFeed | null>(null);
  const [paused, setPaused] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/announcements", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (active && result.success && result.data?.enabled) setFeed(result.data as AnnouncementFeed);
      })
      .catch(() => { /* The header remains usable if announcements are unavailable. */ });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    const track = trackRef.current;
    if (!feed?.enabled || !feed.messages.length || !viewport || !group || !track) return;

    let frame = 0;
    let previousTime = 0;
    let segmentWidth = group.getBoundingClientRect().width;
    let offset = feed.direction === "right" ? -segmentWidth : 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyPosition = () => { track.style.transform = `translate3d(${offset}px, 0, 0)`; };
    const resizeObserver = new ResizeObserver(() => {
      segmentWidth = group.getBoundingClientRect().width;
      offset = feed.direction === "right" ? -segmentWidth : 0;
      applyPosition();
    });
    resizeObserver.observe(viewport);
    resizeObserver.observe(group);

    const animate = (time: number) => {
      if (previousTime && !paused && !reducedMotion.matches && segmentWidth > 0) {
        const elapsedSeconds = Math.min((time - previousTime) / 1000, 0.05);
        const delta = feed.speed * elapsedSeconds;
        offset += feed.direction === "right" ? delta : -delta;
        if (feed.direction === "right" && offset >= 0) offset -= segmentWidth;
        if (feed.direction === "left" && offset <= -segmentWidth) offset += segmentWidth;
        applyPosition();
      }
      previousTime = time;
      frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [feed, paused]);

  const messages = feed?.messages.filter((message) => message.text.trim()) ?? [];
  if (!feed?.enabled || messages.length === 0) return null;

  return (
    <div className="flex h-8 items-center border-b border-white/10 bg-[#160d08]/90 text-[#f2ead9]">
      <div className="mx-auto flex h-full w-full items-center gap-2 px-3 sm:px-5">
          <div
            ref={viewportRef}
            className="min-w-0 flex-1 overflow-hidden"
            role="region"
            aria-label="Announcements"
            aria-live="off"
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setPaused(true); }}
            onPointerLeave={(event) => { if (event.pointerType === "mouse") setPaused(false); }}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}
          >
            <div ref={trackRef} className="flex w-max items-center will-change-transform">
              {[0, 1].map((copy) => (
                <div key={copy} ref={copy === 0 ? groupRef : undefined} aria-hidden={copy === 1} className="flex shrink-0 items-center">
                  {messages.map((message, index) => (
                    <span key={`${copy}-${message.id}`} className="flex shrink-0 items-center gap-2 px-5 text-[11px] font-medium tracking-wide sm:px-8 sm:text-xs">
                      <Sparkles className="size-3 shrink-0 text-[#c9a06a]" aria-hidden="true" />
                      {message.href ? <Link href={message.href} tabIndex={copy === 1 ? -1 : undefined} className="whitespace-nowrap transition-colors hover:text-[#c9a06a] focus-visible:underline">{message.text}</Link> : <span className="whitespace-nowrap">{message.text}</span>}
                      {index < messages.length - 1 && <span className="ml-3 h-1 w-1 rounded-full bg-[#c9a06a]/70" aria-hidden="true" />}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setPaused((current) => !current)} className="flex size-7 shrink-0 items-center justify-center rounded-full text-[#f2ead9]/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#c9a06a]" aria-label={paused ? "Resume announcements" : "Pause announcements"}>
            {paused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}
          </button>
      </div>
    </div>
  );
}
