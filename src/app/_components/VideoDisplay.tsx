import { getVideoEmbedUrl, normalizeVideoUrl, type SanityVideo } from "../lib/sanity";
import { VideoIframe, VideoWrap } from "./styled/ObraStyles";

interface VideoDisplayProps {
  video?: string | SanityVideo | null;
  title?: string;
}

export function VideoDisplay({ video, title }: VideoDisplayProps) {
  const videoUrl = normalizeVideoUrl(video ?? null);
  const embedUrl = getVideoEmbedUrl(videoUrl);
  const isIframeVideo = Boolean(embedUrl) && /youtube|vimeo/i.test(videoUrl ?? "");

  return (
    <VideoWrap>
      {isIframeVideo ? (
        <VideoIframe
          src={embedUrl ?? undefined}
          title={title ?? "Vídeo"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <video
          src={videoUrl ?? undefined}
          controls
          playsInline
          preload="metadata"
          style={{
            width: "100%",
            maxWidth: "100%",
            display: "block",
            border: 0,
            background: "var(--background)",
          }}
        />
      )}
    </VideoWrap>
  );
}
