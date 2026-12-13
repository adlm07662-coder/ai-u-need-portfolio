import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Container from '../components/ui/Container';
import { getProjects, type Project, backendReady } from '../lib/supabase';
import portfolioAssets from 'virtual:portfolio-assets';

const categories = ['all', 'video-editing', 'photo-editing', 'logo-design', 'motion-graphics', 'product-advertisements', 'data-entry'];
type PortfolioItem = Pick<Project, 'id' | 'category' | 'media_url'> & {
 media_type: Project['media_type'] | 'document' | 'youtube';
 poster?: string;
 youtubeId?: string;
 aspect?: 'vertical' | 'horizontal';
};

function normalizeCategory(category: string) {
 return category === 'product-ads' ? 'product-advertisements' : category;
}

const localItems: PortfolioItem[] = portfolioAssets.map(asset => ({
 id: asset.id,
 category: normalizeCategory(asset.category),
 media_url: asset.media_url,
 media_type: asset.media_type,
 poster: asset.poster,
}));

const youtubeItems: PortfolioItem[] = [
 { id: 'youtube-short-uZOHfqnk64Q', category: 'video-editing', media_url: 'https://www.youtube.com/watch?v=uZOHfqnk64Q', media_type: 'youtube', youtubeId: 'uZOHfqnk64Q', aspect: 'vertical' },
 { id: 'youtube-short-_-Cu0arnrbM', category: 'video-editing', media_url: 'https://www.youtube.com/watch?v=_-Cu0arnrbM', media_type: 'youtube', youtubeId: '_-Cu0arnrbM', aspect: 'vertical' },
 { id: 'youtube-short-N-NJuiv-qgY', category: 'video-editing', media_url: 'https://www.youtube.com/watch?v=N-NJuiv-qgY', media_type: 'youtube', youtubeId: 'N-NJuiv-qgY', aspect: 'vertical' },
 { id: 'youtube-short-k9STs46dpq4', category: 'video-editing', media_url: 'https://www.youtube.com/watch?v=k9STs46dpq4', media_type: 'youtube', youtubeId: 'k9STs46dpq4', aspect: 'vertical' },
 { id: 'youtube-video-8f1bfPaBVAQ', category: 'video-editing', media_url: 'https://www.youtube.com/watch?v=8f1bfPaBVAQ', media_type: 'youtube', youtubeId: '8f1bfPaBVAQ', aspect: 'horizontal' },
 { id: 'youtube-video-iwZeFjWUOtk', category: 'video-editing', media_url: 'https://www.youtube.com/watch?v=iwZeFjWUOtk', media_type: 'youtube', youtubeId: 'iwZeFjWUOtk', aspect: 'horizontal' },
];

function YouTubeVideo({ videoId, aspect, t }: { videoId: string; aspect: 'vertical' | 'horizontal'; t: (key: string) => string }) {
 const host = useRef<HTMLDivElement>(null);
 const [nearViewport, setNearViewport] = useState(false);
 const [supportsIntersectionObserver, setSupportsIntersectionObserver] = useState(true);

 useEffect(() => {
  const node = host.current;
  if (!node) return;
  if (!('IntersectionObserver' in window)) {
   setSupportsIntersectionObserver(false);
   return;
  }
  const observer = new IntersectionObserver(([entry]) => {
   if (entry.isIntersecting) {
    setNearViewport(true);
    observer.disconnect();
   }
  }, { rootMargin: '100px 0px' });
  observer.observe(node);
  return () => observer.disconnect();
 }, []);

 return <div
  ref={host}
  className={`relative bg-black ${aspect === 'vertical' ? 'aspect-[9/16]' : 'aspect-video'}`}
 >
  {nearViewport
   ? <iframe
      title={t('portfolio.youtubeVideoAlt')}
      src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&playsinline=1&rel=0`}
      loading="lazy"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className="absolute inset-0 h-full w-full"
     />
   : !supportsIntersectionObserver
    ? <button
       type="button"
       className="neon-control absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-volt-200"
       onClick={() => setNearViewport(true)}
      >{t('portfolio.loadYouTubeVideo')}</button>
    : null}
 </div>;
}

function PortfolioVideo({ src, poster, t }: { src: string; poster?: string; t: (key: string) => string }) {
 const host = useRef<HTMLDivElement>(null);
 const videoRef = useRef<HTMLVideoElement>(null);
 const [nearViewport, setNearViewport] = useState(false);
 const [supportsIntersectionObserver, setSupportsIntersectionObserver] = useState(true);
 const [playing, setPlaying] = useState(false);
 const [ended, setEnded] = useState(false);
 const [failed, setFailed] = useState(false);

 useEffect(() => {
  const node = host.current;
  if (!node) return;
  if (!('IntersectionObserver' in window)) {
   setSupportsIntersectionObserver(false);
   return;
  }
  const observer = new IntersectionObserver(([entry]) => {
   if (entry.isIntersecting) {
    setNearViewport(true);
    observer.disconnect();
   }
  }, { rootMargin: '100px 0px' });
  observer.observe(node);
  return () => observer.disconnect();
 }, []);

 function togglePlayback() {
  const video = videoRef.current;
  if (!video || failed) return;
  if (video.paused) {
   if (video.ended) video.currentTime = 0;
   void video.play().catch(() => setFailed(true));
  } else {
   video.pause();
  }
 }

 return <div ref={host} className="relative aspect-[4/3] bg-black">
  {nearViewport ? <>
   <video
    ref={videoRef}
    src={src}
    poster={poster}
    preload="metadata"
    playsInline
    aria-label={t('portfolio.videoAlt')}
    className="h-full w-full object-cover"
    onClick={togglePlayback}
    onLoadedMetadata={event => {
     const video = event.currentTarget;
     if (!poster && video.duration > 0) video.currentTime = Math.min(0.1, video.duration / 2);
    }}
    onPlay={() => { setPlaying(true); setEnded(false); }}
    onPause={() => setPlaying(false)}
    onEnded={() => { setPlaying(false); setEnded(true); }}
    onError={() => setFailed(true)}
   />
   {failed
    ? <span role="alert" className="absolute bottom-4 start-4 px-2 py-2 text-xs text-white">{t('portfolio.videoUnavailable')}</span>
    : <button
       type="button"
       className="neon-control absolute bottom-4 start-4 px-2 py-2 text-xs font-semibold text-white"
       onClick={togglePlayback}
      >{ended ? t('portfolio.replayVideo') : playing ? t('portfolio.pauseVideo') : t('portfolio.playVideo')}</button>}
  </> : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#101d32] to-[#05080e]">
   {!supportsIntersectionObserver && <button type="button" className="neon-control px-2 py-2 text-xs text-volt-200" onClick={() => setNearViewport(true)}>{t('portfolio.loadVideo')}</button>}
  </div>}
 </div>;
}

function PortfolioDocument({ src, t }: { src: string; t: (key: string) => string }) {
 return <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-[#101d32] to-[#05080e]">
  <a href={src} target="_blank" rel="noreferrer" className="neon-control px-2 py-2 text-center text-sm text-volt-200">{t('portfolio.openDocument')}</a>
 </div>;
}

export default function Portfolio() {
 const { i18n, t } = useTranslation();
 const ar = i18n.language.startsWith('ar');
 const [filter, setFilter] = useState('all');
 const [remoteItems, setRemoteItems] = useState<Project[]>([]);
 const [loading, setLoading] = useState(backendReady);
 const [loadError, setLoadError] = useState(false);
 const [selectedImage, setSelectedImage] = useState<string | null>(null);

 useEffect(() => {
  let active = true;
  async function load() {
   if (!backendReady) {
    setLoading(false);
    return;
   }
   try {
    const data = await getProjects(true);
    if (active) setRemoteItems(data);
   } catch {
    if (active) setLoadError(true);
   } finally {
    if (active) setLoading(false);
   }
  }
  void load();
  return () => { active = false; };
 }, []);

 useEffect(() => {
  if (!selectedImage) return;
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  function closeOnEscape(event: KeyboardEvent) {
   if (event.key === 'Escape') setSelectedImage(null);
  }
  window.addEventListener('keydown', closeOnEscape);
  return () => {
   document.body.style.overflow = previousOverflow;
   window.removeEventListener('keydown', closeOnEscape);
  };
 }, [selectedImage]);

 const remotePortfolioItems: PortfolioItem[] = remoteItems.map(item => ({
  ...item,
  category: normalizeCategory(item.category),
 }));
 const localMediaUrls = new Set(localItems.map(item => item.media_url));
 const uniqueRemoteItems = remotePortfolioItems.filter(item => !localMediaUrls.has(item.media_url));
 const existingItems = [...uniqueRemoteItems, ...localItems].filter(item => item.category !== 'video-editing');
 const items: PortfolioItem[] = [...existingItems, ...youtubeItems];
 const visible = items.filter(item => filter === 'all' || item.category === filter);

 return <>
  <Container className="py-20 sm:py-28">
   <p className="eyebrow">SELECTED WORK / 03</p>
   <h1 className="mt-4 text-5xl font-semibold sm:text-7xl">{ar ? 'معرض الأعمال' : 'Selected work'}<span className="text-volt-400">.</span></h1>
   <p className="mt-5 max-w-xl text-steel-400">{ar ? 'مجموعة من الأعمال الإبداعية، مع إضافة مشاريع جديدة عند تجهيزها.' : 'A selection of creative work, with new projects added as they are ready.'}</p>
   <div className="my-10 flex flex-wrap gap-2">
    {categories.map(category => <button
     key={category}
     type="button"
     aria-pressed={filter === category}
     className="neon-control px-2 py-2 text-xs text-steel-400"
     onClick={() => setFilter(category)}
    >{t(`portfolio.categories.${category}`)}</button>)}
   </div>
   {loadError && <p role="status" className="mb-6 text-sm text-amber-300">{ar ? 'تعذر تحميل بعض المشاريع المنشورة من الخادم. الملفات المحلية ما زالت معروضة.' : 'Some published projects could not be loaded from the backend. Local assets are still shown.'}</p>}
   {loading && visible.length === 0
    ? <p className="py-20 text-center text-steel-500">{ar ? 'جارٍ تحميل الأعمال…' : 'Loading projects…'}</p>
    : visible.length === 0
     ? <div className="relative overflow-hidden px-6 py-24 text-center">
        <h2 className="mt-6 text-2xl font-semibold">{items.length ? (ar ? 'لا توجد أعمال في هذا التصنيف بعد' : 'No work in this category yet') : (ar ? 'الأعمال قيد الإضافة' : 'The portfolio is being prepared')}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-steel-500">{items.length ? (ar ? 'لا توجد عينات متاحة في هذا التصنيف حتى الآن.' : 'No samples are available in this category yet.') : (ar ? 'لم تتم إضافة أعمال بعد.' : 'No projects have been added yet.')}</p>
       </div>
     : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(item => <article key={item.id} className="tech-card overflow-hidden rounded-2xl">
        {item.media_type === 'video'
         ? <PortfolioVideo src={item.media_url} poster={item.poster} t={t}/>
         : item.media_type === 'youtube' && item.youtubeId && item.aspect
          ? <YouTubeVideo videoId={item.youtubeId} aspect={item.aspect} t={t}/>
         : item.media_type === 'document'
          ? <PortfolioDocument src={item.media_url} t={t}/>
          : <button
             type="button"
             className={`neon-control block aspect-[4/3] w-full overflow-hidden bg-black p-0 ${item.category === 'logo-design' ? 'bg-[#0b1423]' : ''}`}
             aria-label={t('portfolio.openImage')}
             onClick={() => setSelectedImage(item.media_url)}
            >
             <img
              src={item.media_url}
              alt={t('portfolio.imageAlt')}
              loading="lazy"
              decoding="async"
              className={`h-full w-full ${item.category === 'logo-design' ? 'object-contain p-8' : 'object-cover'}`}
             />
            </button>}
       </article>)}</div>}
  </Container>
  {selectedImage && <div
   className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060b]/95 p-4"
   role="presentation"
   onClick={() => setSelectedImage(null)}
  >
   <div
    role="dialog"
    aria-modal="true"
    aria-label={t('portfolio.imageAlt')}
    className="flex max-h-full max-w-[95vw] flex-col gap-3"
    onClick={event => event.stopPropagation()}
   >
    <div className="flex justify-end">
     <button type="button" className="neon-control px-2 py-2 text-sm text-white" onClick={() => setSelectedImage(null)}>{t('portfolio.closeImage')}</button>
    </div>
    <img src={selectedImage} alt={t('portfolio.imageAlt')} className="max-h-[82vh] max-w-full object-contain"/>
   </div>
  </div>}
 </>;
}
