import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Film } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getSiteImages, getSiteVideos, type WebsiteTemplate } from '../data/websitesData';
import { VideoPlayer } from './VideoPlayer';

interface TemplatePreviewProps {
  site: WebsiteTemplate;
  compact?: boolean;
  /** Interval in ms for automatic image cycling (default 2800ms) */
  autoPlayMs?: number;
  /** External controlled slide index (optional, used inside detail modal) */
  activeIndex?: number;
  onActiveIndexChange?: (idx: number) => void;
}

const THEME_PALETTES = [
  { bg: 'bg-[#082F49]', surface: 'bg-[#0C4A6E]', accent: 'bg-sky-400', text: 'text-white', muted: 'text-sky-200/85', border: 'border-sky-800/80' },
  { bg: 'bg-white', surface: 'bg-sky-50/60', accent: 'bg-sky-500', text: 'text-slate-900', muted: 'text-slate-500', border: 'border-sky-200/80' },
  { bg: 'bg-slate-950', surface: 'bg-slate-900', accent: 'bg-sky-500', text: 'text-slate-100', muted: 'text-slate-400', border: 'border-slate-800' },
  { bg: 'bg-[#F0F9FF]', surface: 'bg-white', accent: 'bg-sky-600', text: 'text-slate-900', muted: 'text-slate-500', border: 'border-sky-200' },
];

export function TemplatePreview({
  site,
  compact = false,
  autoPlayMs = 2800,
  activeIndex,
  onActiveIndexChange,
}: TemplatePreviewProps) {
  const images = useMemo(() => getSiteImages(site), [site]);
  const videos = useMemo(() => getSiteVideos(site), [site]);

  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [internalIndex, setInternalIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const validImages = useMemo(
    () => images.filter((url) => !failedUrls[url]),
    [images, failedUrls]
  );

  const currentIdx =
    typeof activeIndex === 'number'
      ? validImages.length > 0
        ? activeIndex % validImages.length
        : 0
      : validImages.length > 0
        ? internalIndex % validImages.length
        : 0;

  const setSlideIndex = (next: number) => {
    const safe = validImages.length > 0 ? (next + validImages.length) % validImages.length : 0;
    setInternalIndex(safe);
    onActiveIndexChange?.(safe);
  };

  // Reset slide index when image list changes
  useEffect(() => {
    setInternalIndex(0);
    setFailedUrls({});
  }, [site.id, site.image, site.images]);

  // Automatic slideshow cycling when multiple images exist
  useEffect(() => {
    if (validImages.length <= 1 || isHovered) return;
    const timer = window.setInterval(() => {
      setInternalIndex((prev) => {
        const next = (prev + 1) % validImages.length;
        onActiveIndexChange?.(next);
        return next;
      });
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [validImages.length, isHovered, autoPlayMs, onActiveIndexChange]);

  // 1. Render Auto-Cycling Image Slideshow if 1+ valid images exist
  if (validImages.length > 0) {
    const currentSrc = validImages[currentIdx] ?? validImages[0];
    const hasMultiple = validImages.length > 1;

    return (
      <div
        className="relative h-full w-full overflow-hidden bg-slate-900 select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={currentSrc}
            src={currentSrc}
            alt={`${site.title} preview ${currentIdx + 1}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            initial={{ opacity: 0.25, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2, scale: 0.99 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onError={() =>
              setFailedUrls((prev) => ({
                ...prev,
                [currentSrc]: true,
              }))
            }
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </AnimatePresence>

        {/* Bottom Subtle Gradient for Controls Visibility */}
        {(hasMultiple || videos.length > 0) && !compact && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent" />
        )}

        {/* Prev / Next Hover Controls for Multiple Images */}
        {hasMultiple && !compact && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                setSlideIndex(currentIdx - 1);
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/55 text-white opacity-0 group-hover:opacity-100 hover:bg-sky-600 transition-all backdrop-blur-xs"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                setSlideIndex(currentIdx + 1);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/55 text-white opacity-0 group-hover:opacity-100 hover:bg-sky-600 transition-all backdrop-blur-xs"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Slide Dots + Photo / Video Indicators */}
        {!compact && (hasMultiple || videos.length > 0) && (
          <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
            {videos.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/70 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                <Film className="h-3 w-3 text-sky-300" />
                ভিডিও ({videos.length})
              </span>
            ) : (
              <span />
            )}

            {hasMultiple && (
              <div className="flex items-center gap-1.5" aria-label="Image slideshow indicators">
                {validImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSlideIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === currentIdx
                        ? 'w-5 bg-sky-400'
                        : 'w-1.5 bg-white/60 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // 2. If there are NO images, but a video exists, render muted video preview
  if (videos.length > 0 && !compact) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-slate-950">
        <VideoPlayer url={videos[0]} title={site.title} autoPlayMuted controls={false} />
      </div>
    );
  }

  // 3. Default Interactive Miniature Browser Mockup Fallback
  const palette = THEME_PALETTES[site.id % THEME_PALETTES.length];
  const domainLabel = site.liveUrl.replace(/^https?:\/\//, '').split('/').slice(0, 2).join('/');

  return (
    <div
      className={`h-full w-full ${palette.bg} flex flex-col justify-between p-3 select-none overflow-hidden transition-transform duration-300 ease-out group-hover:scale-[1.02]`}
      aria-label={`${site.title} layout preview`}
    >
      {/* Miniature Browser Chrome */}
      <div className={`flex items-center justify-between px-2.5 py-1.5 rounded-t-md border-b ${palette.border} ${palette.surface}`}>
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400/50" />
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400/50" />
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400/50" />
        </div>
        <span className={`text-[9px] font-mono truncate max-w-[160px] ${palette.muted}`}>
          {domainLabel}
        </span>
        <span className={`text-[8px] font-medium ${palette.muted}`}>
          #{String(site.id).padStart(2, '0')}
        </span>
      </div>

      {/* Category-tailored Miniature Layout */}
      <div className={`flex-1 ${palette.surface} border-x border-b ${palette.border} rounded-b-md p-3 flex flex-col justify-between gap-2.5`}>
        {/* Mini Navbar */}
        <div className="flex items-center justify-between">
          <span className={`text-[10px] font-display font-bold tracking-tight truncate max-w-[120px] ${palette.text}`}>
            {site.title.split(' ').slice(0, 2).join(' ')}
          </span>
          <div className="flex items-center gap-2">
            <span className={`h-1 w-5 rounded-sm ${palette.muted} bg-current opacity-30`} />
            <span className={`h-1 w-5 rounded-sm ${palette.muted} bg-current opacity-30`} />
            <span className={`h-2.5 w-7 rounded-sm ${palette.accent}`} />
          </div>
        </div>

        {/* Category-Specific Body Mockup */}
        {site.category === 'E-Commerce' && (
          <div className="flex-1 flex flex-col justify-between gap-2">
            <div className={`rounded p-2 border ${palette.border} flex items-center justify-between`}>
              <div className="space-y-1">
                <div className={`text-[11px] font-display font-semibold leading-tight ${palette.text}`}>
                  {site.title}
                </div>
                <div className={`h-1 w-16 rounded-sm ${palette.muted} bg-current opacity-30`} />
              </div>
              <div className={`h-6 w-12 rounded ${palette.accent} opacity-90`} />
            </div>
            {!compact && (
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((item) => (
                  <div key={item} className={`rounded border ${palette.border} p-1.5 space-y-1`}>
                    <div className="h-8 rounded-sm bg-gradient-to-br from-slate-200/30 to-sky-500/15" />
                    <div className={`h-1 w-8 rounded-sm ${palette.muted} bg-current opacity-40`} />
                    <div className={`h-1 w-5 rounded-sm ${palette.accent} opacity-80`} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {site.category === 'Portfolio' && (
          <div className="flex-1 flex flex-col justify-between gap-2">
            <div className="space-y-1 pt-0.5">
              <div className={`text-xs font-display font-bold leading-tight ${palette.text}`}>
                {site.title}
              </div>
              <div className={`h-1 w-24 rounded-sm ${palette.muted} bg-current opacity-35`} />
            </div>
            {!compact && (
              <div className="grid grid-cols-2 gap-1.5 flex-1">
                <div className={`rounded border ${palette.border} bg-gradient-to-tr from-sky-500/20 to-slate-400/10 p-1.5 flex items-end`}>
                  <div className={`h-1 w-10 rounded-sm ${palette.text} bg-current opacity-60`} />
                </div>
                <div className={`rounded border ${palette.border} bg-gradient-to-br from-emerald-500/20 to-slate-400/10 p-1.5 flex items-end`}>
                  <div className={`h-1 w-10 rounded-sm ${palette.text} bg-current opacity-60`} />
                </div>
              </div>
            )}
          </div>
        )}

        {site.category === 'Business' && (
          <div className="flex-1 flex flex-col justify-between gap-2">
            <div className="grid grid-cols-5 gap-2 items-center">
              <div className="col-span-3 space-y-1.5">
                <div className={`text-[11px] font-display font-bold leading-tight ${palette.text}`}>
                  {site.title}
                </div>
                <div className={`h-1 w-20 rounded-sm ${palette.muted} bg-current opacity-35`} />
                <div className={`h-3 w-12 rounded-sm ${palette.accent}`} />
              </div>
              <div className={`col-span-2 h-14 rounded border ${palette.border} p-1.5 flex flex-col justify-end gap-1`}>
                <div className="flex items-end gap-1 h-8">
                  <span className={`w-1/4 h-3 rounded-t-sm ${palette.accent} opacity-40`} />
                  <span className={`w-1/4 h-5 rounded-t-sm ${palette.accent} opacity-65`} />
                  <span className={`w-1/4 h-4 rounded-t-sm ${palette.accent} opacity-50`} />
                  <span className={`w-1/4 h-7 rounded-t-sm ${palette.accent}`} />
                </div>
              </div>
            </div>
            {!compact && (
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((k) => (
                  <div key={k} className={`rounded border ${palette.border} p-1.5 space-y-1`}>
                    <div className={`h-1.5 w-6 rounded-sm ${palette.text} bg-current opacity-70`} />
                    <div className={`h-1 w-full rounded-sm ${palette.muted} bg-current opacity-25`} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {site.category === 'Restaurant' && (
          <div className="flex-1 flex flex-col justify-between gap-2">
            <div className={`rounded p-2 border ${palette.border} bg-gradient-to-r from-emerald-600/15 to-amber-500/10`}>
              <div className={`text-[11px] font-display font-bold leading-tight ${palette.text}`}>
                {site.title}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className={`h-2.5 w-10 rounded-sm ${palette.accent}`} />
                <span className={`h-1 w-10 rounded-sm ${palette.muted} bg-current opacity-40`} />
              </div>
            </div>
            {!compact && (
              <div className="space-y-1.5">
                {[1, 2].map((row) => (
                  <div key={row} className={`flex items-center justify-between border-b ${palette.border} pb-1`}>
                    <div className="space-y-0.5">
                      <div className={`h-1.5 w-16 rounded-sm ${palette.text} bg-current opacity-65`} />
                      <div className={`h-1 w-24 rounded-sm ${palette.muted} bg-current opacity-30`} />
                    </div>
                    <div className={`h-1.5 w-6 rounded-sm ${palette.accent} opacity-80`} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {site.category === 'Landing Page' && (
          <div className="flex-1 flex flex-col justify-between gap-2">
            <div className="text-center space-y-1.5 pt-1">
              <div className={`text-[11px] font-display font-bold leading-tight ${palette.text}`}>
                {site.title}
              </div>
              <div className={`mx-auto h-1 w-24 rounded-sm ${palette.muted} bg-current opacity-35`} />
              <div className="flex justify-center gap-1.5 pt-0.5">
                <span className={`h-3 w-12 rounded-sm ${palette.accent}`} />
                <span className={`h-3 w-10 rounded-sm border ${palette.border}`} />
              </div>
            </div>
            {!compact && (
              <div className={`rounded border ${palette.border} p-2 grid grid-cols-2 gap-1.5`}>
                <div className={`h-6 rounded-sm ${palette.accent} opacity-15`} />
                <div className={`h-6 rounded-sm ${palette.accent} opacity-25`} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
