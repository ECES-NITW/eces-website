"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./home.module.css";

type PreviewPhoto = { src: string; th: string; title: string; event: string; w: number; h: number };

export function GalleryPreview({ photos }: { photos: PreviewPhoto[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion || photos.length < 2) return;
    const timer = window.setInterval(() => setIndex(previous => (previous + 1) % photos.length), 5000);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, photos.length]);

  if (!photos.length) return null;
  return (
    <div className={styles.galleryPreview}>
      {photos.map((photo, i) => (
        <figure key={photo.src} className={styles.gallerySlide} data-active={i === index} aria-hidden={i !== index}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/gallery/${photo.th}`} alt={photo.title} width={photo.w} height={photo.h} loading="lazy" decoding="async" />
          <figcaption>{photo.event}</figcaption>
        </figure>
      ))}
      {photos.length > 1 && !reducedMotion && <button type="button" className={styles.galleryToggle} onClick={() => setPlaying(value => !value)} aria-label={playing ? "Pause gallery preview" : "Play gallery preview"} title={playing ? "Pause" : "Play"}>
        {playing ? <Pause size={17} /> : <Play size={17} />}
      </button>}
    </div>
  );
}
