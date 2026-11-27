"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

export function SpinStage({
  frames,
  videoUrl,
  name,
  autoPlay = false,
}: {
  frames: string[];
  videoUrl?: string | null;
  name: string;
  autoPlay?: boolean;
}) {
  const photos = frames.filter(Boolean);
  const [mode, setMode] = useState<"spin" | "video">(photos.length ? "spin" : "video");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const drag = useRef<{ x: number; index: number } | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (autoPlay && photos.length > 1 && !reduce) setPlaying(true);
  }, [autoPlay, photos.length]);

  useEffect(() => {
    if (!playing || photos.length < 2) return;
    const delay = photos.length > 12 ? 140 : 560;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % photos.length);
    }, delay);
    return () => window.clearInterval(timer);
  }, [playing, photos.length]);

  if (!photos.length && !videoUrl) return null;

  const label = photos.length >= 12 ? `${Math.round((index / photos.length) * 360)}°` : `${index + 1} / ${photos.length}`;

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (photos.length < 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, index };
    setPlaying(false);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || photos.length < 2) return;
    const shift = Math.round((event.clientX - drag.current.x) / 18);
    const next = drag.current.index + shift;
    setIndex(((next % photos.length) + photos.length) % photos.length);
  }

  return (
    <div className="panel overflow-hidden">
      {videoUrl && photos.length ? (
        <div className="flex gap-2 border-b border-white/10 p-3">
          <button type="button" onClick={() => setMode("spin")} className={mode === "spin" ? "btn-blaze px-4 py-2" : "btn-ghost px-4 py-2"}>
            360° frames
          </button>
          <button type="button" onClick={() => setMode("video")} className={mode === "video" ? "btn-blaze px-4 py-2" : "btn-ghost px-4 py-2"}>
            Action video
          </button>
        </div>
      ) : null}

      {mode === "video" && videoUrl ? (
        <video key={videoUrl} controls playsInline poster={photos[0]} className="aspect-video w-full bg-black object-cover">
          <source src={videoUrl} type="video/mp4" />
        </video>
      ) : (
        <div
          className="spin-stage relative aspect-[4/3] cursor-grab bg-[radial-gradient(circle_at_center,#3a2a22,transparent_58%),linear-gradient(#1c1c24,#0b0b0f)] active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => {
            drag.current = null;
          }}
        >
          <img src={photos[index] || photos[0]} alt={`${name}, frame ${index + 1}`} className="h-full w-full object-contain" draggable={false} />
          {photos.length > 1 ? (
            <div className="pointer-events-none absolute left-4 top-4 flex gap-2">
              <span className="rounded-full border border-blaze/40 bg-obsidian/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blaze">
                Drag to spin
              </span>
              <span className="rounded-full border border-white/15 bg-obsidian/80 px-2.5 py-1 font-mono text-[10px] text-white">{label}</span>
            </div>
          ) : null}
        </div>
      )}

      {mode === "spin" && photos.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
          <input
            type="range"
            min={0}
            max={photos.length - 1}
            value={index}
            aria-label="Spin position"
            className="w-40 accent-blaze"
            onChange={(event) => {
              setPlaying(false);
              setIndex(Number(event.target.value));
            }}
          />
          <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => setPlaying((value) => !value)}>
            {playing ? "Pause" : "Auto-spin"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
