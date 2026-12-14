import { NavLink, Outlet, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import Container from '../components/ui/Container';
import LanguageSwitcher from '../components/LanguageSwitcher';
import AmbientParticles from '../components/AmbientParticles';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `neon-control nav-link ${isActive ? 'nav-link-active' : ''}`;

export default function MainLayout() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <div className="site-shell flex min-h-screen flex-col">
      <AmbientParticles />
      <a href="#main" className="skip-link">{t('nav.skip')}</a>
      <header className="site-header sticky top-0 z-40">
        <Container className="flex min-h-[76px] items-center justify-between gap-4">
          <Link to="/" onClick={() => setOpen(false)} className="brand-lockup" dir="ltr" aria-label={`${t('brand.owner')} · ${t('brand.name')}`}>
            <img
              src={`${import.meta.env.BASE_URL}assets/brand/ai-u-need-symbol.png`}
              alt=""
              width={517}
              height={628}
              decoding="async"
              className="brand-symbol"
            />
            <span className="brand-names">
              <span className="brand-owner">{t('brand.owner')}</span>
              <span className="brand-studio">{t('brand.name')}<span className="text-cyan-300">.</span></span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navClass}>{t('nav.home')}</NavLink>
            <NavLink to="/portfolio" className={navClass}>{t('nav.work')}</NavLink>
            <NavLink to="/contact" className={navClass}>{t('nav.contact')}</NavLink>
            <LanguageSwitcher />
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <LanguageSwitcher />
            <button
              aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen(value => !value)}
              className="neon-control mobile-menu-toggle"
            >
              {open ? t('nav.close') : t('nav.menu')}
            </button>
          </div>
        </Container>
        {open && (
          <div id="mobile-navigation" className="mobile-navigation px-5 py-4 md:hidden">
            <nav className="mx-auto flex max-w-6xl flex-col gap-2">
              <NavLink onClick={() => setOpen(false)} to="/" end className={navClass}>{t('nav.home')}</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/portfolio" className={navClass}>{t('nav.work')}</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/contact" className={navClass}>{t('nav.contact')}</NavLink>
            </nav>
          </div>
        )}
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="site-footer mt-12">
        <Container className="flex flex-col gap-4 py-7 text-xs text-steel-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {t('brand.owner')} · {t('brand.name')}</span>
          <span className="flex flex-wrap items-center gap-4">
            <span>{t('brand.tagline')}</span>
            <a
              href="https://www.instagram.com/aiuneed_0?fqnt=M3BtNzljdGN3cXI="
              target="_blank"
              rel="noreferrer"
              aria-label={t('footer.instagram')}
              className="neon-control footer-social"
            >
              {t('footer.instagram')}
            </a>
          </span>
        </Container>
      </footer>
    </div>
  );
}
