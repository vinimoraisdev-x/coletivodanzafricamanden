"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import type { GalleryPhoto } from "@/lib/types";

export function LightboxGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (index === null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIndex(null);
      if (event.key === "ArrowRight") {
        setIndex((current) =>
          current === null ? current : (current + 1) % photos.length,
        );
        setZoom(1);
      }
      if (event.key === "ArrowLeft") {
        setIndex((current) =>
          current === null
            ? current
            : (current - 1 + photos.length) % photos.length,
        );
        setZoom(1);
      }
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, photos.length]);

  const active = index !== null ? photos[index] : null;

  function close() {
    setIndex(null);
    setZoom(1);
  }

  function showPhoto(nextIndex: number) {
    setIndex(nextIndex);
    setZoom(1);
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, photoIndex) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => {
              setIndex(photoIndex);
              setZoom(1);
            }}
            aria-label={photo.alt || "Abrir foto"}
            className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-night text-left"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              className="object-cover transition duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </button>
        ))}
      </div>

      {active ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-3 backdrop-blur-[2px] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={active.alt}
          onClick={close}
        >
          <div className="relative flex h-full w-full max-w-6xl flex-col">
            <div
              className="mb-3 flex items-start justify-between gap-3 text-bone"
              onClick={(event) => event.stopPropagation()}
            >
              {active.credit ? (
                <p className="min-w-0 flex-1 text-xs leading-snug text-bone/80 sm:text-sm">
                  {active.credit}
                </p>
              ) : (
                <span />
              )}
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  className="rounded-full border border-gold/30 p-2"
                  onClick={() => setZoom((value) => Math.max(1, value - 0.25))}
                  aria-label="Diminuir zoom"
                >
                  <ZoomOut size={18} />
                </button>
                <button
                  type="button"
                  className="rounded-full border border-gold/30 p-2"
                  onClick={() => setZoom((value) => Math.min(3, value + 0.25))}
                  aria-label="Aumentar zoom"
                >
                  <ZoomIn size={18} />
                </button>
                <button
                  type="button"
                  className="rounded-full border border-gold/30 p-2"
                  onClick={close}
                  aria-label="Fechar"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="relative min-h-0 flex-1">
              <div className="absolute inset-0 flex items-center justify-center overflow-auto px-12 sm:px-14">
                {/* The featured photo uses a native img so the clickable box matches the visible picture. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={active.src}
                  alt={active.alt}
                  className="max-h-full max-w-full object-contain transition-transform duration-200"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "center center",
                  }}
                  onClick={(event) => event.stopPropagation()}
                />
              </div>
              {photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    className="absolute left-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold/30 bg-night/80 text-bone sm:left-1 sm:h-12 sm:w-12"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (index === null) return;
                      showPhoto((index - 1 + photos.length) % photos.length);
                    }}
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    className="absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold/30 bg-night/80 text-bone sm:right-1 sm:h-12 sm:w-12"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (index === null) return;
                      showPhoto((index + 1) % photos.length);
                    }}
                    aria-label="Próxima foto"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
