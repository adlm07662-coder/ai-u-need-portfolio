import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Container from '../components/ui/Container';
import { getProjects, type Project, backendReady } from '../lib/supabase';
import portfolioAssets from 'virtual:portfolio-assets';

const categories = ['all', 'video-editing', 'photo-editing', 'logo-design', 'motion-graphics', 'product-advertisements', 'data-entry'];
type PortfolioItem = Pick<Project, 'id' | 'category' | 'media_url'> & {
 media_type: 'image' | 'document';
};

function normalizeCategory(category: string) {
 return category === 'product-ads' ? 'product-advertisements' : category;
}

function isVideoUrl(url: string) {
 return /\.(m4v|mov|mp4|ogv|webm)(?:[?#]|$)/i.test(url);
}

function isRenderableRemoteProject(item: Project): item is Project & { media_type: 'image' } {
 return item.media_type === 'image' &&
  normalizeCategory(item.category) !== 'video-editing' &&
  !isVideoUrl(item.media_url);
}

const localItems: PortfolioItem[] = portfolioAssets.map(asset => ({
 id: asset.id,
 category: normalizeCategory(asset.category),
 media_url: asset.media_url,
 media_type: asset.media_type,
}));

const featuredVideoId = '8f1bfPaBVAQ';
const youtubeItems: Array<{ id: string; aspect: 'vertical' | 'horizontal' }> = [
 { id: 'uZOHfqnk64Q', aspect: 'vertical' },
 { id: '_-Cu0arnrbM', aspect: 'vertical' },
 { id: 'N-NJuiv-qgY', aspect: 'vertical' },
 { id: 'k9STs46dpq4', aspect: 'vertical' },
 { id: 'iwZeFjWUOtk', aspect: 'horizontal' },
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

function PortfolioDocument({ src, t }: { src: string; t: (key: string) => string }) {
 return <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-[#101d32] to-[#05080e]">
  <a href={src} target="_blank" rel="noreferrer" className="neon-control px-2 py-2 text-center text-sm text-volt-200">{t('portfolio.openDocument')}</a>
 </div>;
}

export default function Portfolio() {
 const { i18n, t } = useTranslation();
 const ar = i18n.language.startsWith('ar');
 const [filter, setFilter] = useState('all');
 const [remoteItems, setRemoteItems] = useState<Array<Project & { media_type: 'image' }>>([]);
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
    if (active) setRemoteItems(data.filter(isRenderableRemoteProject));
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
 const existingItems = [...uniqueRemoteItems, ...localItems].filter(item =>
  item.category !== 'video-editing' && !isVideoUrl(item.media_url),
 );
 const visible = existingItems.filter(item => filter === 'all' || item.category === filter);
 const showVideoSection = filter === 'all' || filter === 'video-editing';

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
   {loading && visible.length === 0 && !showVideoSection
    ? <p className="py-20 text-center text-steel-500">{ar ? 'جارٍ تحميل الأعمال…' : 'Loading projects…'}</p>
    : visible.length === 0 && !showVideoSection
     ? <div className="relative overflow-hidden px-6 py-24 text-center">
        <h2 className="mt-6 text-2xl font-semibold">{existingItems.length ? (ar ? 'لا توجد أعمال في هذا التصنيف بعد' : 'No work in this category yet') : (ar ? 'الأعمال قيد الإضافة' : 'The portfolio is being prepared')}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-steel-500">{existingItems.length ? (ar ? 'لا توجد عينات متاحة في هذا التصنيف حتى الآن.' : 'No samples are available in this category yet.') : (ar ? 'لم تتم إضافة أعمال بعد.' : 'No projects have been added yet.')}</p>
       </div>
     : <>
       {showVideoSection && <section className="mb-14" aria-labelledby="portfolio-intro-title">
        <p className="eyebrow">{t('portfolio.featuredIntroLabel')}</p>
        <h2 id="portfolio-intro-title" className="mt-4 text-3xl font-semibold sm:text-4xl">{t('portfolio.featuredIntroTitle')}</h2>
        <p className="mt-4 max-w-3xl text-steel-400">{t('portfolio.featuredIntroDescription')}</p>
        <article className="tech-card mt-7 overflow-hidden rounded-2xl">
         <YouTubeVideo videoId={featuredVideoId} aspect="horizontal" t={t}/>
        </article>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
         {youtubeItems.map(video => <article key={video.id} className="tech-card overflow-hidden rounded-2xl">
          <YouTubeVideo videoId={video.id} aspect={video.aspect} t={t}/>
         </article>)}
        </div>
       </section>}
       {visible.length > 0 && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(item => <article key={item.id} className="tech-card overflow-hidden rounded-2xl">
        {item.media_type === 'document'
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
      </>}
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
