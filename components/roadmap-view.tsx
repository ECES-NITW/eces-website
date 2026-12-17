import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PillTabs } from "@/components/pill-tabs";
import { academicResources } from "@/lib/roadmap-sections";
import { roadmapTracks, type Track } from "@/lib/roadmaps";

const trackItems = [
  ...roadmapTracks.map(track => ({ label: track.label, href: `/roadmaps/${track.id}` })),
  { label: academicResources.label, href: "/roadmaps" },
];

export function RoadmapView({ track }: { track?: Track }) {
  return <main className="events-page">
    <div className="events-intro">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */}
      <a className="back-link" href="/"><ArrowLeft size={16} /> Back to home</a>
      <div className="events-heading">
        <div>
          <h1>PLAN YOUR PATH.<br /><span>PREP SMARTER.</span></h1>
          <p>Find course materials or prepare for internships and placements.</p>
        </div>
        <div className="events-side-note"><span>ECE SOCIETY</span><strong>Start where<br />you are.</strong></div>
      </div>
    </div>

    <div className="mb-10 flex justify-center">
      <PillTabs
        ariaLabel="Roadmap tracks"
        items={trackItems}
        activeHref={track ? `/roadmaps/${track.id}` : "/roadmaps"}
      />
    </div>

    {track ? <section className="roadmap-track" aria-label={`${track.label} roadmap`}>
      <p className="roadmap-blurb">{track.blurb}</p>
      {track.topics.map((topic, index) => (
        <article className="roadmap-topic" key={topic.title}>
          <span className="roadmap-step">{String(index + 1).padStart(2, "0")}</span>
          <div className="roadmap-body">
            <h2>{topic.title}</h2>
            <p>{topic.description}</p>
            {topic.resources.length > 0 && <ul className="roadmap-resources">
              {topic.resources.map(resource => (
                <li key={resource.url}>
                  <a href={resource.url} target="_blank" rel="noopener noreferrer">
                    <small>{resource.type}</small>{resource.label} <ArrowUpRight size={14} />
                  </a>
                </li>
              ))}
            </ul>}
          </div>
        </article>
      ))}
    </section> : <section id={academicResources.id} className="academic-resources" aria-labelledby="academic-resources-title">
      <div className="section-topline">
        <h2 id="academic-resources-title">{academicResources.label}</h2>
        <p>{academicResources.description} Sign in with your college email account to open these links.</p>
      </div>
      <ul className="roadmap-resources academic-resource-years">
        {academicResources.years.map(year => (
          <li key={year.href}>
            <a href={year.href} target="_blank" rel="noopener noreferrer">
              <span>
                <strong>{year.label}</strong>
                <small>{year.semesters}</small>
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <ul className="roadmap-resources academic-resource-folder">
        <li>
          <a href={academicResources.folder.href} target="_blank" rel="noopener noreferrer">
            <small>folder</small>{academicResources.folder.label}
            <span className="sr-only"> (opens in a new tab)</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </li>
      </ul>
    </section>}
  </main>;
}
