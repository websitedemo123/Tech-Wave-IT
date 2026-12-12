import { useEffect, useMemo, useState } from 'react';
import { parseVideoSource } from '../data/websitesData';
import { resolveVideoUrl } from '../utils/videoStore';

interface VideoPlayerProps {
  url: string;
  title?: string;
  autoPlayMuted?: boolean;
  controls?: boolean;
  className?: string;
}

export function VideoPlayer({
  url,
  title = 'Website demo video',
  autoPlayMuted = false,
  controls = true,
  className = 'h-full w-full',
}: VideoPlayerProps) {
  const parsed = useMemo(() => parseVideoSource(url), [url]);
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    parsed.kind === 'direct' && !parsed.srcUrl.startsWith('idb://') ? parsed.srcUrl : ''
  );
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
    if (parsed.kind !== 'direct') return;

    if (!parsed.srcUrl.startsWith('idb://')) {
      setResolvedSrc(parsed.srcUrl);
      return;
    }

    let revokedUrl: string | null = null;
    let active = true;

    resolveVideoUrl(parsed.srcUrl)
      .then((objectUrl) => {
        if (!active) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        revokedUrl = objectUrl;
        setResolvedSrc(objectUrl);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [parsed]);

  if (parsed.kind === 'youtube' || parsed.kind === 'vimeo') {
    return (
      <iframe
        src={parsed.embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className={`${className} border-0 bg-slate-950`}
      />
    );
  }

  if (loadError) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-slate-900 text-slate-300 text-xs sm:text-sm p-4 text-center`}
      >
        ভিডিওটি লোড করা যায়নি। সঠিক MP4, YouTube অথবা Vimeo লিংক ব্যবহার করুন।
      </div>
    );
  }

  if (!resolvedSrc) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-slate-900 text-sky-200 text-xs sm:text-sm`}
      >
        ভিডিও লোড হচ্ছে...
      </div>
    );
  }

  return (
    <video
      src={resolvedSrc}
      controls={controls}
      autoPlay={autoPlayMuted}
      muted={autoPlayMuted}
      loop={autoPlayMuted}
      playsInline
      onError={() => setLoadError(true)}
      className={`${className} object-cover bg-slate-950`}
    />
  );
}
