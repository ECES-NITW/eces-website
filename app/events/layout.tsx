import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Events | ECE Society NIT Warangal",
  description: "Events from the ECE Society at NIT Warangal. Coming soon!",
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
