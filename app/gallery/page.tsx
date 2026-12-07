import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gallery | ECE Society NIT Warangal",
  description: "Explore photographs from ECE Society events at NIT Warangal.",
};

export default function GalleryPage() {
  return (
    <main
      style={{
        width: "100%",
        minHeight: "750px",
        paddingTop: "12px",
      }}
    >
      <iframe
        src="/gallery/index.html"
        title="ECE Society Gallery"
        style={{
          display: "block",
          width: "100%",
          height: "calc(100svh - 84px)",
          minHeight: "750px",
          border: "none",
        }}
        loading="eager"
      />
    </main>
  );
}
