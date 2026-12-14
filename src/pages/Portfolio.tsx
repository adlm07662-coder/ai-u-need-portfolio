import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Container from '../components/ui/Container';
import YouTubeVideo from '../components/YouTubeVideo';
import { getProjects, type Project, backendReady } from '../lib/supabase';
import portfolioAssets from 'virtual:portfolio-assets';
import { featuredVideo, portfolioVideos } from '../lib/portfolioVideos';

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

const localItems: PortfolioItem[] = portfolioAssets.map((asset) => ({
  id: asset.id,
  category: normalizeCategory(asset.category),
  media_url: asset.media_url,
  media_type: asset.media_type,
}));

function PortfolioDocument({ src, label }: { src: string; label: string }) {
  return (
    <div className="document-frame">
      <a href={src} target="_blank" rel="noreferrer" className="neon-control document-link">
        {label}
      </a>
    </div>
  );
}

export default function Portfolio() {
  const { t } = useTranslation();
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

  const remotePortfolioItems: PortfolioItem[] = remoteItems.map((item) => ({
    ...item,
    category: normalizeCategory(item.category),
  }));
  const localMediaUrls = new Set(localItems.map((item) => item.media_url));
  const uniqueRemoteItems = remotePortfolioItems.filter((item) => !localMediaUrls.has(item.media_url));
  const existingItems = [...uniqueRemoteItems, ...localItems].filter((item) =>
    item.category !== 'video-editing' && !isVideoUrl(item.media_url),
  );
  const visible = existingItems.filter((item) => filter === 'all' || item.category === filter);
  const showVideoSection = filter === 'all' || filter === 'video-editing';

  return (
    <>
      <Container className="pb-20 pt-14 sm:pb-28 sm:pt-20">
        <div className="portfolio-heading">
          <p className="eyebrow">{t('portfolio.headingEyebrow')}</p>
          <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_.7fr] lg:items-end">
            <h1 className="text-[clamp(3rem,7vw,6.5rem)] font-semibold leading-[.98] tracking-[-.05em]">
              {t('portfolio.title')}<span className="text-cyan-300">.</span>
            </h1>
            <p className="max-w-xl leading-7 text-steel-400 lg:justify-self-end">{t('portfolio.description')}</p>
          </div>
        </div>

        <div className="filter-row my-10 flex flex-wrap gap-2" role="group" aria-label={t('portfolio.filterLabel')}>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={filter === category}
              className="neon-control filter-chip"
              onClick={() => setFilter(category)}
            >
              {t(`portfolio.categories.${category}`)}
            </button>
          ))}
        </div>

        {loadError && (
          <p role="status" className="mb-6 rounded-xl border border-amber-300/20 bg-amber-200/[.05] px-4 py-3 text-sm text-amber-200">
            {t('portfolio.loadError')}
          </p>
        )}

        {showVideoSection && (
          <section className="portfolio-video-section" aria-labelledby="portfolio-intro-title">
            <div className="grid items-end gap-5 pb-7 sm:grid-cols-[.8fr_1.2fr] sm:pb-9">
              <div>
                <p className="eyebrow">{t('portfolio.featuredIntroLabel')}</p>
                <h2 id="portfolio-intro-title" className="mt-3 text-3xl font-semibold sm:text-5xl">
                  {t('portfolio.featuredIntroTitle')}
                </h2>
              </div>
              <p className="max-w-2xl leading-7 text-steel-400 sm:justify-self-end">
                {t('portfolio.featuredIntroDescription')}
              </p>
            </div>
            <div className="featured-video-wrap">
              <YouTubeVideo
                videoId={featuredVideo.id}
                aspect={featuredVideo.aspect}
                title={t('portfolio.youtubeVideoAlt')}
                posterAlt={t('portfolio.youtubePosterAlt')}
                playLabel={t('portfolio.playYouTubeVideo')}
              />
            </div>
            <div className="portfolio-video-grid mt-5 sm:mt-7">
              {portfolioVideos.slice(1).map((video) => (
                <div key={video.id}>
                  <article className="work-video-card">
                    <YouTubeVideo
                      videoId={video.id}
                      aspect={video.aspect}
                      title={t('portfolio.youtubeVideoAlt')}
                      posterAlt={t('portfolio.youtubePosterAlt')}
                      playLabel={t('portfolio.playYouTubeVideo')}
                    />
                  </article>
                </div>
              ))}
            </div>
          </section>
        )}

        {loading && visible.length === 0 && !showVideoSection ? (
          <p className="py-20 text-center text-steel-400">{t('portfolio.loading')}</p>
        ) : visible.length === 0 && !showVideoSection ? (
          <div className="empty-portfolio">
            <h2 className="text-2xl font-semibold">
              {existingItems.length ? t('portfolio.emptyCategory') : t('portfolio.emptyPortfolio')}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-steel-400">
              {existingItems.length ? t('portfolio.emptyCategoryDescription') : t('portfolio.emptyPortfolioDescription')}
            </p>
          </div>
        ) : visible.length > 0 ? (
          <section className="mt-20 sm:mt-28" aria-label={t('portfolio.visualProjects')}>
            <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">{t('portfolio.visualProjects')}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((item) => (
                <div key={item.id}>
                  <article className="portfolio-image-card">
                    {item.media_type === 'document' ? (
                      <PortfolioDocument src={item.media_url} label={t('portfolio.openDocument')} />
                    ) : (
                      <button
                        type="button"
                        className={`neon-control portfolio-image-button ${item.category === 'logo-design' ? 'portfolio-logo-image' : ''}`}
                        aria-label={t('portfolio.openImage')}
                        onClick={() => setSelectedImage(item.media_url)}
                      >
                        <img
                          src={item.media_url}
                          alt={t('portfolio.imageAlt')}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )}
                  </article>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </Container>

      {selectedImage && (
        <div
          className="image-modal-backdrop"
          role="presentation"
          onClick={() => setSelectedImage(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('portfolio.imageAlt')}
            className="image-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                className="neon-control modal-close"
                onClick={() => setSelectedImage(null)}
              >
                {t('portfolio.closeImage')}
              </button>
            </div>
            <img src={selectedImage} alt={t('portfolio.imageAlt')} className="max-h-[82vh] max-w-full object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
