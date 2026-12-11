"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { VideoModal } from "@/components/video-modal";
import { track } from "@/lib/tracker";

type VideoItem = { id: string; title: string; youtubeId: string; youtubeUrl: string; viewCountDisplay: string; durationLabel: string | null; customThumbnailUrl: string | null; format: string };

export function VideoTheater({ project, label = "Watch full edit", eventName = "project_play" }: { project: VideoItem; label?: string; eventName?: "showreel_play" | "project_play" }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  function start() {
    track(eventName, { projectId: project.id, youtubeId: project.youtubeId });
    if (eventName === "project_play") track("project_modal_open", { projectId: project.id });
    setOpen(true);
  }
  const poster = project.customThumbnailUrl ?? `https://i.ytimg.com/vi/${project.youtubeId}/hqdefault.jpg`;
  return <>
    <button ref={triggerRef} type="button" className="theater-poster" onClick={start} aria-label={`Play ${project.title}`}>
      <img src={poster} alt={`Video thumbnail for ${project.title}`} loading="eager" />
      <span className="play-orb"><Play size={27} fill="currentColor" aria-hidden="true" /></span>
      <span className="theater-caption"><span><strong>{project.title}</strong><small>{label}</small></span><span className="mono">{project.viewCountDisplay} VIEWS</span></span>
    </button>
    {open && <VideoModal project={project} onClose={() => setOpen(false)} returnFocusRef={triggerRef} />}
  </>;
}