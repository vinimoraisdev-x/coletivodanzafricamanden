"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

export type HeroSlide = {
  src: string;
  alt: string;
  objectPosition?: string;
};

const AUTOPLAY_MS = 5600;
const SWIPE_PX = 42;

export function HeroCarousel({
  slides,
  className = "",
  sizes = "(max-width: 1024px) 100vw, 50vw",
}: {
  slides: HeroSlide[];
  className?: string;
  sizes?: string;
}) {
  const count = slides.length;
  const loop = count > 1;
  const trackSlides = loop
    ? [slides[count - 1], ...slides, slides[0]]
    : slides;
  const [index, setIndex] = useState(loop ? 1 : 0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const labelId = useId();
  const realIndex = loop ? (index - 1 + count) % count : 0;

  const goToTrack = useCallback(
    (next: number) => {
      if (!loop) return;
      setAnimate(true);
      setIndex(next);
    },
    [loop],
  );

  const goPrev = useCallback(() => {
    goToTrack(index <= 0 ? count - 1 : index - 1);
  }, [count, goToTrack, index]);
  const goNext = useCallback(() => {
    goToTrack(index >= count + 1 ? 2 : index + 1);
  }, [count, goToTrack, index]);

  useEffect(() => {
    if (animate) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  useEffect(() => {
    if (!loop || paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setAnimate(true);
      setIndex((current) => (current >= count + 1 ? 2 : current + 1));
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [loop, paused]);

  function onTrackEnd() {
    if (!loop) return;
    if (index === 0) {
      setAnimate(false);
      setIndex(count);
    } else if (index === count + 1) {
      setAnimate(false);
      setIndex(1);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (!loop) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!loop || event.button !== 0) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Some browsers reject capture for synthetic or already-released pointers.
    }
    setPaused(true);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    pointer.current = null;
    setPaused(false);
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNext();
    else goPrev();
  }

  function onPointerCancel() {
    pointer.current = null;
    setPaused(false);
  }

  if (!count) return null;

  return (
    <section
      className={`hero-carousel ${className}`.trim()}
      aria-roledescription="carrossel"
      aria-labelledby={labelId}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <p id={labelId} className="sr-only">
        Fotos do coletivo DanzÁfrica Mandén
      </p>
      <div
        className="hero-carousel-viewport"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div
          className={`hero-carousel-track${animate ? "" : " is-instant"}`}
          style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
          onTransitionEnd={onTrackEnd}
        >
          {trackSlides.map((slide, slideIndex) => {
            const isActive = slideIndex === index;
            return (
              <div
                key={`${slide.src}-${slideIndex}`}
                className="hero-carousel-slide"
                aria-hidden={!isActive}
              >
                <Image
                  src={slide.src}
                  alt={isActive ? slide.alt : ""}
                  fill
                  className="object-cover"
                  style={{ objectPosition: slide.objectPosition ?? "center" }}
                  sizes={sizes}
                  draggable={false}
                />
              </div>
            );
          })}
        </div>
      </div>

      {loop ? (
        <>
          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-arrow-prev"
            onClick={goPrev}
            aria-label="Foto anterior"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-arrow-next"
            onClick={goNext}
            aria-label="Próxima foto"
          >
            <ChevronRight size={22} />
          </button>
          <div className="hero-carousel-dots" role="tablist" aria-label="Fotos do coletivo">
            {slides.map((slide, slideIndex) => {
              const selected = slideIndex === realIndex;
              return (
                <button
                  key={slide.src}
                  type="button"
                  role="tab"
                  className={`hero-carousel-dot${selected ? " is-active" : ""}`}
                  aria-label={`Ir para a foto ${slideIndex + 1}`}
                  aria-selected={selected}
                  onClick={() => goToTrack(slideIndex + 1)}
                />
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}
