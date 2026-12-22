import type { VideoRef } from "@/lib/blocks/schemas";

// A WebM video. Nothing downloads until the visitor presses play.
export function VideoPlayer({ video, className = "" }: { video: VideoRef; className?: string }) {
  return (
    <video data-component="VideoPlayer" controls playsInline preload="none" poster={video.poster} aria-label={video.label} className={className}>
      <source src={video.src} type="video/webm" />
      {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
    </video>
  );
}
