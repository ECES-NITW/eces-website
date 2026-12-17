"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import { PillTabs } from "@/components/pill-tabs";
import { academicResources } from "@/lib/roadmap-sections";
import { roadmapTracks } from "@/lib/roadmaps";

const trackItems = roadmapTracks.map(item => ({ label: item.label }));

export function RoadmapView() {
  const [trackId, setTrackId] = useState(roadmapTracks[0].id);
  const track = roadmapTracks.find(item => item.id === trackId) ?? roadmapTracks[0];

  return <main className="events-page">
    <div className="events-intro">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */}
      <a className="back-link" href="/"><ArrowLeft size={16} /> Back to home</a>
      <div className="events-heading">
        <div>
          <h1>PLAN YOUR PATH.<br /><span>PREP SMARTER.</span></h1>
          <p>Roadmaps and resources for internships and placements.</p>
        </div>
        <div className="events-side-note"><span>ECE SOCIETY</span><strong>Start where<br />you are.</strong></div>
      </div>
      <a className="home-event-cta" href={`#${academicResources.id}`}>
        Browse academic resources <ArrowDown size={18} aria-hidden="true" />
      </a>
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
    </section>

    <section id={academicResources.id} className="academic-resources" aria-labelledby="academic-resources-title">
      <div className="section-topline">
        <h2 id="academic-resources-title">{academicResources.label}</h2>
        <p>{academicResources.description} Sign in with a Google account that has access to open the year indexes.</p>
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
    </section>
  </main>;
}
