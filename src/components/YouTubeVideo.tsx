import { useState } from 'react';
import { Play } from 'lucide-react';

export type VideoAspect = 'vertical' | 'horizontal';

export default function YouTubeVideo({
  videoId,
  aspect,
  title,
  posterAlt,
  playLabel,
}: {
  videoId: string;
  aspect: VideoAspect;
  title: string;
  posterAlt: string;
  playLabel: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={`video-frame relative overflow-hidden bg-[#08111f] ${aspect === 'vertical' ? 'aspect-[9/16]' : 'aspect-video'}`}>
      {playing ? (
        <iframe
          title={title}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          className="video-poster absolute inset-0 grid h-full w-full place-items-center text-white"
          aria-label={playLabel}
          onClick={() => setPlaying(true)}
        >
          {aspect === 'vertical' && (
            <img
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="video-poster-fill video-poster-image absolute inset-0 h-full w-full object-cover"
            />
          )}
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt={posterAlt}
            loading="lazy"
            decoding="async"
            className={`video-poster-image absolute inset-0 z-[1] h-full w-full ${aspect === 'vertical' ? 'object-contain' : 'object-cover'}`}
          />
          <span className="video-play relative z-10 grid h-14 w-14 place-items-center rounded-full border border-white/60 bg-[#07101d]/85 ps-1 shadow-lg transition duration-300 sm:h-16 sm:w-16">
            <Play size={22} fill="currentColor" aria-hidden="true" />
          </span>
          <span className="sr-only">{playLabel}</span>
        </button>
      )}
    </div>
  );
}
