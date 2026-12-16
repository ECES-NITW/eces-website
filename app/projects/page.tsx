import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { getSection } from "@/lib/site-sections";

export const metadata: Metadata = {
  title: "Projects | ECE Society NIT Warangal",
  description: "Student projects from the ECE Society at NIT Warangal.",
};

// Publish the Projects page by clearing its hidden flag and setting ready in lib/site-sections.ts.
export default function ProjectsPage() {
  if (getSection("projects").hidden) notFound();

  return <ComingSoon section="projects" plans={[
    "Project write-ups with photos and build notes",
    "The students behind each build",
    "Work from workshops and society events",
  ]} />;
}
