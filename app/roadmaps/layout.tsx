import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roadmaps | ECE Society NIT Warangal",
  description: "Software and hardware roadmaps for internships and placements, and academic resources for ECE courses.",
};

export default function RoadmapsLayout({ children }: { children: React.ReactNode }) {
  return children;
}