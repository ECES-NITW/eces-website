import { notFound } from "next/navigation";
import { RoadmapView } from "@/components/roadmap-view";
import { roadmapTracks } from "@/lib/roadmaps";

export default async function RoadmapTrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track: id } = await params;
  const track = roadmapTracks.find(item => item.id === id);
  if (!track) notFound();

  return <RoadmapView track={track} />;
}
