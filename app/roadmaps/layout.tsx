import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roadmaps | ECE Society NIT Warangal",
  description: "Software and hardware preparation roadmaps, course materials, and past question papers for ECE students.",
};

export default function RoadmapsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
