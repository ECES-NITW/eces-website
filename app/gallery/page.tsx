import type { Metadata } from "next";
import styles from "./gallery.module.css";

export const metadata: Metadata = {
  title: "Gallery | ECE Society NIT Warangal",
  description: "Explore photographs from ECE Society events at NIT Warangal.",
};

export default function GalleryPage() {
  return (
    <main className={styles.page}>
      {/* The gallery lives in public/gallery/embed.html. Don't name it index.html: Cloudflare would then
          redirect /gallery to /gallery/ and serve that file on its own, skipping this page and the site shell. */}
      <iframe
        className={styles.frame}
        src="/gallery/embed.html"
        title="ECE Society Gallery"
        loading="eager"
      />
    </main>
  );
}
