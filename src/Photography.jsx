import React, { useCallback, useEffect, useRef, useState } from "react";
import { albums } from "./photoAlbums";

function Lightbox({ album, index, onClose, onStep }) {
  const photo = album.photos[index];
  const total = album.photos.length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, onStep]);

  // Preload neighbours so arrowing through feels instant.
  useEffect(() => {
    [1, -1].forEach((d) => {
      const p = album.photos[(index + d + total) % total];
      const img = new Image();
      img.src = `/photos/${album.slug}/full/${p.file}`;
    });
  }, [album, index, total]);

  // Touch swipe: the photo follows the finger horizontally; release past the
  // threshold to change photo, otherwise it snaps back.
  const touch = useRef(null);
  const [dragX, setDragX] = useState(0);
  const SWIPE_THRESHOLD = 50;

  const onTouchStart = (e) => {
    if (e.touches.length !== 1) return; // leave pinch-zoom alone
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, horizontal: null };
  };
  const onTouchMove = (e) => {
    const start = touch.current;
    if (!start || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (start.horizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      start.horizontal = Math.abs(dx) > Math.abs(dy);
    }
    if (start.horizontal) setDragX(dx);
  };
  const onTouchEnd = () => {
    const start = touch.current;
    touch.current = null;
    if (start?.horizontal && Math.abs(dragX) > SWIPE_THRESHOLD) {
      onStep(dragX < 0 ? 1 : -1);
    }
    setDragX(0);
  };

  const arrow =
    "absolute top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white text-2xl hover:bg-white/25 transition";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${album.title}, photo ${index + 1} of ${total}`}
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      style={{ touchAction: "pan-y pinch-zoom" }}
    >
      <img
        key={photo.file}
        src={`/photos/${album.slug}/full/${photo.file}`}
        alt={`${album.title}, photo ${index + 1} of ${total}`}
        className="max-h-[88vh] max-w-full rounded-lg object-contain shadow-2xl select-none"
        style={{
          transform: `translateX(${dragX}px)`,
          transition: dragX === 0 ? "transform 200ms ease-out" : "none",
        }}
        draggable={false}
        onClick={(e) => e.stopPropagation()}
      />
      <button
        type="button"
        className={`${arrow} left-3 md:left-6`}
        aria-label="Previous photo"
        onClick={(e) => { e.stopPropagation(); onStep(-1); }}
      >
        ‹
      </button>
      <button
        type="button"
        className={`${arrow} right-3 md:right-6`}
        aria-label="Next photo"
        onClick={(e) => { e.stopPropagation(); onStep(1); }}
      >
        ›
      </button>
      <button
        type="button"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white text-xl hover:bg-white/25 transition"
        aria-label="Close"
        onClick={onClose}
      >
        ✕
      </button>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/70">
        {index + 1} / {total}
      </div>
    </div>
  );
}

const thumb = (album, p) => `/photos/${album.slug}/thumb/${p.file}`;

function useLightbox(total) {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d) => setOpen((i) => (i === null ? i : (i + d + total) % total)),
    [total]
  );
  return { open, setOpen, close, step };
}

function Tile({ album, photo, index, onOpen, className = "" }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      className={`group block w-full overflow-hidden rounded-xl bg-earth-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${className}`}
      aria-label={`Open ${album.title} photo ${index + 1}`}
    >
      <img
        src={thumb(album, photo)}
        alt=""
        width={photo.w}
        height={photo.h}
        loading="lazy"
        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
      />
    </button>
  );
}

// Full album, used on the /photography/ page.
function Album({ album }) {
  const { open, setOpen, close, step } = useLightbox(album.photos.length);
  return (
    <section id={album.slug} className="scroll-mt-24">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-earth-900">{album.title}</h2>
          {album.description && <p className="text-earth-600">{album.description}</p>}
        </div>
        <span className="shrink-0 text-right text-sm text-earth-600">
          {album.photos.length} photos
          {album.camera && <span className="block italic">Shot on {album.camera}</span>}
        </span>
      </div>
      <div className="columns-2 md:columns-3 gap-3">
        {album.photos.map((p, i) => (
          <Tile key={p.file} album={album} photo={p} index={i} onOpen={setOpen} className="mb-3 break-inside-avoid" />
        ))}
      </div>
      {open !== null && <Lightbox album={album} index={open} onClose={close} onStep={step} />}
    </section>
  );
}

// Homepage teaser: a few highlights from the newest album and a link to the full page.
export function PhotographyTeaser() {
  const album = albums[0];
  const { open, setOpen, close, step } = useLightbox(album?.photos.length ?? 0);
  if (!album) return null;
  const picks = (album.highlights ?? album.photos.slice(0, 3).map((p) => p.file))
    .map((f) => album.photos.findIndex((p) => p.file === f))
    .filter((i) => i >= 0)
    .slice(0, 3);

  return (
    <section id="photography" className="py-10 border-t border-earth-200">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold text-brand-700">Photography</h2>
        <a href="/photography/" className="text-sm text-skyish-400 hover:text-skyish-600 underline underline-offset-4">
          View all photos →
        </a>
      </div>
      <p className="mb-4 text-earth-600">
        <a href={`/photography/#${album.slug}`} className="font-medium text-earth-900 hover:text-brand-700">
          {album.title}
        </a>
        {album.description && <> · {album.description}</>}
        {album.camera && <span className="italic"> · Shot on {album.camera}</span>}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {picks.map((i) => (
          <Tile key={i} album={album} photo={album.photos[i]} index={i} onOpen={setOpen} className="aspect-[3/2]" />
        ))}
      </div>
      {open !== null && <Lightbox album={album} index={open} onClose={close} onStep={step} />}
    </section>
  );
}

// The /photography/ page.
export default function PhotographyPage() {
  return (
    <main className="mx-auto max-w-screen px-4">
      <div className="py-12">
        <a href="/" className="text-sm text-skyish-400 hover:text-skyish-600">← Back to home</a>
        <h1 className="mt-4 text-4xl md:text-5xl font-bold text-brand-700 tracking-tight">Photography</h1>
        <p className="mt-3 max-w-2xl text-earth-700 leading-relaxed">
          I’ve recently started getting into photography, and I’m using this space as a personal photo journal to
          document and hold on to my experiences.
        </p>
        {albums.length > 1 && (
          <nav className="mt-6 flex flex-wrap gap-2">
            {albums.map((a) => (
              <a key={a.slug} href={`#${a.slug}`} className="text-sm px-3 py-1.5 rounded-lg border border-earth-200 bg-white hover:bg-earth-100 text-brand-700">
                {a.title}
              </a>
            ))}
          </nav>
        )}
      </div>
      <div className="space-y-16 pb-10">
        {albums.map((a) => <Album key={a.slug} album={a} />)}
      </div>
    </main>
  );
}
