"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Play, X, ExternalLink } from "lucide-react";
import type { VideoItem } from "@/lib/types";
import { getEmbedUrl } from "@/lib/video";
import { formatDate } from "@/lib/format";

export function VideoGallery({ videos }: { videos: VideoItem[] }) {
  const [active, setActive] = useState<VideoItem | null>(null);
  const embed = active ? getEmbedUrl(active.provider, active.url) : null;

  useEffect(() => {
    if (!active) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active]);

  return (
    <>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() => setActive(video)}
            className="group overflow-hidden rounded-3xl border border-dust/40 bg-paper text-left text-ink transition hover:-translate-y-1"
          >
            <div className="relative aspect-video bg-night">
              <Image
                src={video.thumbnail || "/brand/logo-quadrada-amarelo.webp"}
                alt={video.title}
                fill
                className="object-cover opacity-90 transition group-hover:opacity-100"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="rounded-full bg-clay p-3 text-bone shadow-lg">
                  <Play size={22} fill="currentColor" />
                </span>
              </span>
            </div>
            <div className="p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-clay">
                {formatDate(video.date)}
              </p>
              <h3 className="font-display mt-2 text-2xl">{video.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{video.summary}</p>
            </div>
          </button>
        ))}
      </div>

      {active ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="absolute -top-12 right-0 rounded-full border border-white/30 bg-black/40 p-2 text-bone"
              onClick={() => setActive(null)}
              aria-label="Fechar"
            >
              <X size={18} />
            </button>
            <p className="mb-3 text-sm text-bone">{active.title}</p>
            {embed ? (
              <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl">
                <iframe
                  src={embed}
                  title={active.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <a
                href={active.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-clay px-5 py-3 text-sm uppercase tracking-[0.14em] text-bone"
              >
                Abrir vídeo <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
