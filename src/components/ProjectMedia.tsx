"use client";

import Image from "next/image";
import type { Ref } from "react";
import type { Project } from "@/data/projects";

/** Still frame of a project: the screenshot, or the poster of a recording. */
export function MediaStill({ project, sizes }: { project: Project; sizes: string }) {
  const media = project.media;
  const src = media.kind === "video" ? media.poster : media.src;
  return <Image src={src} alt={media.alt} fill sizes={sizes} quality={85} className="media-fill" />;
}

/**
 * Muted, looping product recording. `preload="none"` + poster: nothing is
 * downloaded until the reel asks it to play.
 */
export function MediaVideo({
  project,
  autoPlay = false,
  videoRef,
}: {
  project: Project;
  autoPlay?: boolean;
  videoRef?: Ref<HTMLVideoElement>;
}) {
  if (project.media.kind !== "video") return null;
  const { mp4, webm, poster } = project.media;
  return (
    <video
      ref={videoRef}
      className="media-fill"
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      autoPlay={autoPlay}
      aria-hidden="true"
      tabIndex={-1}
    >
      <source src={webm} type="video/webm" />
      <source src={mp4} type="video/mp4" />
    </video>
  );
}
