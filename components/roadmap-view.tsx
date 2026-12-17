"use client";

import { useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PillTabs } from "@/components/pill-tabs";
import { roadmapTracks, type Resource } from "@/lib/roadmaps";

const trackItems = roadmapTracks.map(item => ({ label: item.label }));

function ResourceLinks({ resources, className = "roadmap-resources" }: { resources: Resource[]; className?: string }) {
  return <ul className={className}>
    {resources.map(resource => (
      <li key={resource.url}>
        <a href={resource.url} target="_blank" rel="noopener noreferrer">
          <small>{resource.type}</small>{resource.label} <ArrowUpRight size={14} />
        </a>
      </li>
    ))}
  </ul>;
}

export function RoadmapView() {
  const [trackId, setTrackId] = useState(roadmapTracks[0].id);
  const track = roadmapTracks.find(item => item.id === trackId) ?? roadmapTracks[0];

  return <main className="events-page">
    <div className="events-intro">
      <a className="back-link" href="/"><ArrowLeft size={16} /> Back to home</a>
      <div className="events-heading">
        <div>
          <h1>PLAN YOUR PATH.<br /><span>PREP SMARTER.</span></h1>
          <p>Roadmaps for internships and placements, and resources for your ECE courses.</p>
        </div>
        <div className="events-side-note"><span>ECE SOCIETY</span><strong>Start where<br />you are.</strong></div>
      </div>
    </div>

    <div className="mb-10 flex justify-center">
      <PillTabs
        ariaLabel="Roadmap tracks"
        items={trackItems}
        onItemClick={(_item, index) => setTrackId(roadmapTracks[index].id)}
      />
    </div>

    <section className="roadmap-track" aria-label={`${track.label} roadmap`}>
      <p className="roadmap-blurb">{track.blurb}</p>
      {track.links && track.links.length > 0 &&
        <ResourceLinks resources={track.links} className="roadmap-resources roadmap-track-links" />}
      {track.topics.map((topic, index) => (
        <article className="roadmap-topic" key={topic.title}>
          <span className="roadmap-step">{String(index + 1).padStart(2, "0")}</span>
          <div className="roadmap-body">
            <h2>{topic.title}</h2>
            <p>{topic.description}</p>
            {topic.resources.length > 0 && <ResourceLinks resources={topic.resources} />}
          </div>
        </article>
      ))}
    </section>
  </main>;
}