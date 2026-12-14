import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpRight,
  BriefcaseBusiness,
  Clapperboard,
  Database,
  Image as ImageIcon,
  PenTool,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Container from '../components/ui/Container';
import YouTubeVideo from '../components/YouTubeVideo';
import { services, skills } from '../lib/content';
import { featuredVideo, portfolioVideos } from '../lib/portfolioVideos';
import { getCV, getTestimonials, type CVRecord, type Testimonial } from '../lib/supabase';

const serviceIcons = [Clapperboard, ImageIcon, PenTool, Sparkles, BriefcaseBusiness, Database];
const localCvUrl = `${import.meta.env.BASE_URL}assets/cv/Mohamed_Adel_CV_Reviewed_Final.pdf`;

export default function Home() {
  const { t } = useTranslation();
  const [cv, setCv] = useState<CVRecord | null>(null);
  const [reviews, setReviews] = useState<Testimonial[]>([]);

  useEffect(() => {
    let active = true;
    void Promise.all([
      getCV().catch(() => null),
      getTestimonials(true).catch(() => []),
    ]).then(([nextCv, nextReviews]) => {
      if (active) {
        setCv(nextCv);
        setReviews(nextReviews);
      }
    });
    return () => { active = false; };
  }, []);

  const cvUrl = cv?.file_url ?? localCvUrl;

  return (
    <>
      <section className="hero-section relative isolate overflow-hidden pb-12 pt-16 sm:pb-16 sm:pt-24 lg:pt-28">
        <div className="hero-light hero-light-one" aria-hidden="true" />
        <div className="hero-light hero-light-two" aria-hidden="true" />
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
            <div className="relative z-10 animate-rise">
              <p className="eyebrow">{t('home.heroEyebrow')}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-steel-300 sm:text-base">
                <span>{t('brand.owner')}</span>
                <span className="text-cyan-300" aria-hidden="true">×</span>
                <span>{t('brand.name')}</span>
              </div>
              <h1 className="mt-6 max-w-4xl text-[clamp(3.15rem,7.5vw,7.25rem)] font-semibold leading-[.98] tracking-[-.055em]">
                {t('home.heroTitle')}{' '}
                <span className="hero-title-accent">{t('home.heroAccent')}</span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-8 text-steel-300 sm:text-lg">
                {t('home.heroDescription')}
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  to="/portfolio"
                  className="text-action neon-control inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold"
                >
                  {t('home.viewWork')} <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="neon-control inline-flex min-h-11 items-center justify-center px-2 text-sm font-medium text-steel-300 transition-colors hover:text-white"
                >
                  {t('home.startProject')}
                </Link>
              </div>
              <div className="identity-lockup mt-12 grid max-w-xl grid-cols-2 gap-4">
                <div className="identity-item">
                  <span className="identity-mark identity-mark-person" aria-hidden="true">{t('brand.initials')}</span>
                  <span>
                    <span className="identity-name">{t('brand.owner')}</span>
                    <span className="identity-caption">{t('home.personalIdentity')}</span>
                  </span>
                </div>
                <div className="identity-item">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/brand/ai-u-need-symbol.png`}
                    alt=""
                    width={517}
                    height={628}
                    decoding="async"
                    className="identity-logo"
                  />
                  <span>
                    <span className="identity-name">{t('brand.name')}</span>
                    <span className="identity-caption">{t('home.studioIdentity')}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[510px] lg:max-w-none">
              <div
                className="portrait-frame profile-portrait-frame relative mx-auto max-w-[470px]"
                data-ambient-anchor="portrait"
              >
                <div className="portrait-image-clip">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/profile/profile.png.png`}
                    alt={t('home.profilePhotoAlt')}
                    width={1122}
                    height={1402}
                    loading="eager"
                    decoding="async"
                    className="portrait-image aspect-square w-full object-cover object-[50%_18%]"
                  />
                </div>
                <span className="portrait-caption">
                  <span>{t('home.portraitLabel')}</span>
                  <span className="portrait-caption-rule" aria-hidden="true" />
                  <span>{t('brand.owner')}</span>
                </span>
                <span className="portrait-index" aria-hidden="true">{t('brand.initials')} / {t('brand.name')}</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section id="featured-film" className="pb-20 pt-10 sm:pb-28 sm:pt-14" aria-labelledby="featured-film-title">
        <Container>
          <div className="grid items-end gap-6 pb-7 sm:grid-cols-[.8fr_1.2fr] sm:pb-9">
            <div>
              <p className="eyebrow">{t('home.featuredLabel')}</p>
              <h2 id="featured-film-title" className="mt-3 text-3xl font-semibold sm:text-5xl">
                {t('home.featuredTitle')}
              </h2>
            </div>
            <p className="max-w-xl leading-7 text-steel-400 sm:justify-self-end">
              {t('home.featuredDescription')}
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
          <p className="mt-3 text-xs text-steel-400">{t('home.featuredCaption')}</p>
        </Container>
      </section>

      <section className="content-section py-20 sm:py-28" aria-labelledby="selected-work-title">
        <Container>
          <div className="section-heading mb-8 sm:mb-10">
            <div>
              <p className="eyebrow">{t('home.workEyebrow')}</p>
              <h2 id="selected-work-title" className="mt-3 text-3xl font-semibold sm:text-5xl">
                {t('home.workTitle')}
              </h2>
            </div>
            <Link to="/portfolio" className="text-sm font-medium text-cyan-300 hover:text-white">
              {t('home.allWork')} <ArrowUpRight className="ms-1 inline" size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {portfolioVideos.slice(1, 5).map((video, index) => (
              <div key={video.id} className={index % 2 === 1 ? 'sm:mt-12' : ''}>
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
        </Container>
      </section>

      <section className="py-20 sm:py-28" aria-labelledby="services-title">
        <Container>
          <div className="section-heading mb-8 sm:mb-10">
            <div>
              <p className="eyebrow">{t('home.servicesEyebrow')}</p>
              <h2 id="services-title" className="mt-3 text-3xl font-semibold sm:text-5xl">
                {t('home.servicesTitle')}
              </h2>
            </div>
            <p className="max-w-md leading-7 text-steel-400">{t('home.servicesDescription')}</p>
          </div>
          <div className="services-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const Icon = serviceIcons[index];
              return (
                <div key={service}>
                  <article className="service-card h-full">
                    <span className="service-icon" aria-hidden="true"><Icon size={21} strokeWidth={1.7} /></span>
                    <h3 className="mt-7 text-xl font-semibold">{t(`home.services.${service}.title`)}</h3>
                    <p className="mt-3 text-sm leading-7 text-steel-400">
                      {t(`home.services.${service}.description`)}
                    </p>
                  </article>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="content-section py-20 sm:py-28" aria-labelledby="about-title">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:gap-16">
            <div>
              <p className="eyebrow">{t('home.aboutEyebrow')}</p>
              <h2 id="about-title" className="mt-3 text-3xl font-semibold sm:text-5xl">
                {t('home.aboutTitle')}
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="identity-card">
                <p className="identity-caption">{t('home.personalIdentity')}</p>
                <h3 className="mt-3 text-2xl font-semibold">{t('brand.owner')}</h3>
                <p className="mt-4 text-sm leading-7 text-steel-300">{t('home.aboutMohamed')}</p>
              </article>
              <article className="identity-card identity-card-studio">
                <p className="identity-caption">{t('home.studioIdentity')}</p>
                <h3 className="mt-3 text-2xl font-semibold">{t('brand.name')}</h3>
                <p className="mt-4 text-sm leading-7 text-steel-300">{t('home.aboutStudio')}</p>
              </article>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-28" aria-labelledby="skills-title">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr] lg:gap-16">
            <div>
              <p className="eyebrow">{t('home.skillsEyebrow')}</p>
              <h2 id="skills-title" className="mt-3 text-3xl font-semibold sm:text-5xl">
                {t('home.skillsTitle')}
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-steel-400">{t('home.skillsDescription')}</p>
            </div>
            <div className="skills-panel grid gap-x-8 sm:grid-cols-2">
              {skills.map((skill) => (
                <div key={skill.id} className="skill-row">
                  <span>{t(`home.skills.${skill.id}`)}</span>
                  <span className={`skill-level skill-level-${skill.level}`}>
                    {t(`home.levels.${skill.level}`)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="content-section py-20 sm:py-28" aria-labelledby="cv-title">
        <Container>
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <article className="cv-card h-full">
                <p className="eyebrow">{t('home.cvEyebrow')}</p>
                <h2 id="cv-title" className="mt-3 text-3xl font-semibold">{t('home.cvTitle')}</h2>
                <p className="mt-4 max-w-md text-sm leading-7 text-steel-400">{t('home.cvDescription')}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-action neon-control inline-flex items-center gap-2 text-sm font-semibold"
                  >
                    {t('home.viewCV')} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                  <a
                    href={cvUrl}
                    download={cv?.file_name ?? 'Mohamed-Adel-CV.pdf'}
                    className="text-action neon-control inline-flex items-center gap-2 text-sm font-semibold"
                  >
                    {t('home.downloadCV')} <ArrowDownToLine size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            </div>
            <div>
              <article className="testimonial-card h-full">
                <p className="eyebrow">{t('home.testimonialsEyebrow')}</p>
                <h2 className="mt-3 text-3xl font-semibold">{t('home.testimonialsTitle')}</h2>
                {reviews.length ? (
                  <div className="mt-6 space-y-5">
                    {reviews.map((review) => (
                      <blockquote key={review.id} className="testimonial-quote">
                        <p className="text-sm leading-7 text-steel-300">“{review.quote}”</p>
                        <footer className="mt-3 text-xs text-steel-400">
                          {review.client_name}{review.role ? ` · ${review.role}` : ''}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                ) : (
                  <p className="mt-5 max-w-md text-sm leading-7 text-steel-400">
                    {t('home.noTestimonials')}
                  </p>
                )}
              </article>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-24 pt-8 sm:pb-32" aria-labelledby="contact-cta-title">
        <Container>
          <div>
            <div className="contact-banner">
              <div className="contact-banner-copy">
                <p className="eyebrow">{t('home.ctaEyebrow')}</p>
                <h2 id="contact-cta-title" className="mt-4 max-w-4xl text-4xl font-semibold sm:text-6xl">
                  {t('home.ctaTitle')}
                </h2>
                <p className="mt-5 max-w-xl text-sm leading-7 text-steel-300 sm:text-base">
                  {t('home.ctaDescription')}
                </p>
                <Link
                  to="/contact"
                  className="text-action neon-control mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
                >
                  {t('home.ctaButton')} <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </div>
              <span className="contact-banner-mark" aria-hidden="true">{t('brand.name')}</span>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
