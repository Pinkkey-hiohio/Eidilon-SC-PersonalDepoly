"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Maximize2 } from "lucide-react";
import type { Entry } from "@/lib/conversationLog";
import { CALM, type Emotion, type StandDirection } from "@/lib/standAnimations";
import { STAND_ENABLED_KEY, STAND_LAYOUT_KEY, STAND_MODE_KEY } from "@/components/StandSettings";
import { Stand } from "./stand/Stand";
import type { StandOutfits } from "./useStandOutfits";

type Layout = { x: number; y: number; scale: number; mode: "circle" | "full" };
const DEFAULT_LAYOUT: Layout = { x: 0, y: 0, scale: 1, mode: "full" };

export function ChatStand({ characterId, outfits, entries, reducedMotion }: { characterId: string; outfits: StandOutfits; entries: Entry[]; reducedMotion: boolean }) {
  const [enabled, setEnabled] = useState(true);
  const [layout, setLayout] = useState<Layout>(DEFAULT_LAYOUT);
  const [showControls, setShowControls] = useState(false);
  const [nod, setNod] = useState(0);
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const resize = useRef<{ scale: number; startX: number; startY: number } | null>(null);
  const mood = useMemo(() => moodOf(entries), [entries]);
  const circle = localStorage.getItem(STAND_MODE_KEY) === "circle";
  useEffect(() => {
    setEnabled(localStorage.getItem(STAND_ENABLED_KEY) !== "0");
    try { setLayout({ ...DEFAULT_LAYOUT, ...JSON.parse(localStorage.getItem(`${STAND_LAYOUT_KEY}.${characterId}`) ?? "{}"), mode: localStorage.getItem(STAND_MODE_KEY) === "circle" ? "circle" : "full" }); } catch { /* defaults */ }
    const onEnabled = (event: Event) => setEnabled(Boolean((event as CustomEvent<boolean>).detail));
    const onLayout = (event: Event) => setLayout((current) => ({ ...current, ...(event as CustomEvent<Partial<Layout>>).detail }));
    window.addEventListener("eidolon-chat-stand", onEnabled);
    window.addEventListener("eidolon-chat-stand-layout", onLayout);
    return () => { window.removeEventListener("eidolon-chat-stand", onEnabled); window.removeEventListener("eidolon-chat-stand-layout", onLayout); };
  }, [characterId]);
  useEffect(() => setNod((value) => value + 1), [entries.length]);
  if (!enabled) return null;
  const save = (next: Layout) => { setLayout(next); localStorage.setItem(`${STAND_LAYOUT_KEY}.${characterId}`, JSON.stringify(next)); };
  const moveDown = (event: PointerEvent<HTMLDivElement>) => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: layout.x, y: layout.y, startX: event.clientX, startY: event.clientY }; };
  const move = (event: PointerEvent<HTMLDivElement>) => { if (drag.current) save({ ...layout, x: drag.current.x + event.clientX - drag.current.startX, y: drag.current.y + event.clientY - drag.current.startY }); };
  const resizeDown = (event: PointerEvent<HTMLButtonElement>) => { event.currentTarget.setPointerCapture(event.pointerId); resize.current = { scale: layout.scale, startX: event.clientX, startY: event.clientY }; };
  const resizeMove = (event: PointerEvent<HTMLButtonElement>) => { if (resize.current) { const delta = event.clientX - resize.current.startX + resize.current.startY - event.clientY; save({ ...layout, scale: Math.max(0.5, Math.min(1.8, resize.current.scale + delta / 300)) }); } };
  const direction: StandDirection = { ...CALM, mood, looking: true, nod: { kind: mood === "sad" ? "no" : "yes", id: nod } };
  return <div aria-label="立绘" className="pointer-events-none fixed right-6 bottom-20 z-40 h-[min(78vh,780px)] w-[min(42vw,520px)] min-w-72" style={{ transform: `translate(${layout.x}px, ${layout.y}px) scale(${layout.scale})`, transformOrigin: "bottom right" }}>
    <div className={`pointer-events-auto relative ${circle ? "h-64 w-64 overflow-visible rounded-full border-2 border-white/30 bg-her-wall shadow-2xl" : "h-full w-full"}`} onPointerDown={moveDown} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onMouseEnter={() => setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      <div className={circle ? "size-full overflow-hidden rounded-full" : "size-full"}><Stand outfits={outfits.toTry} framing={circle ? "waist" : "full"} isPaused={false} entrance="fade" direction={direction} isReducedMotion={reducedMotion} /></div>
      <div className={`pointer-events-auto absolute ${circle ? "-right-12 -top-2" : "right-2 top-2"} rounded-full bg-black/60 p-1 text-white shadow-lg transition-opacity ${showControls ? "opacity-100" : "opacity-0"}`} onPointerDown={(event) => event.stopPropagation()}>
        <button type="button" title="拖动缩放" aria-label="拖动缩放" className="cursor-nwse-resize rounded-full p-2 hover:bg-white/20" onPointerDown={resizeDown} onPointerMove={resizeMove} onPointerUp={() => { resize.current = null; }}><Maximize2 className="size-4" /></button>
      </div>
    </div>
  </div>;
}

function moodOf(entries: Entry[]): Emotion {
  const text = entries.filter((entry): entry is Extract<Entry, { kind: "character" }> => entry.kind === "character" && !entry.pending).at(-1)?.segments.map((segment) => `${segment.ja} ${segment.zh}`).join(" ") ?? "";
  if (/[悲难寂寞抱歉ごめん]/u.test(text)) return "sad";
  if (/[怒生气讨厌いや]/u.test(text)) return "angry";
  if (/[害羞脸红照れる恥ずかしい]/u.test(text)) return "shy";
  if (/[惊真的吗びっくりえっ]/u.test(text)) return "surprised";
  if (/[开心喜欢谢谢嬉しい楽しい]/u.test(text)) return "happy";
  return "calm";
}
