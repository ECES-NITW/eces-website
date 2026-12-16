import { getSection } from "@/lib/site-sections";

export default function EventsPage() {
  return (
    <main className="events-page">
      <div className="events-intro">
        <h1 className="text-5xl font-semibold">{getSection("events").blurb}</h1>
      </div>
    </main>
  );
}
