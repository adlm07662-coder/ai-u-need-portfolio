import { NavLink, Outlet, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import Container from '../components/ui/Container';
import LanguageSwitcher from '../components/LanguageSwitcher';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `neon-control px-3 py-2 text-xs sm:text-sm ${isActive ? 'text-white' : 'text-steel-400 hover:text-white'}`;

export default function MainLayout() {
  const { i18n, t } = useTranslation();
  const ar = i18n.language.startsWith('ar');
  const [open, setOpen] = useState(false);

  return (
    <div className="site-shell flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <header className="sticky top-0 z-40 bg-transparent">
        <Container className="flex min-h-[76px] items-center justify-between gap-4">
          <Link to="/" onClick={() => setOpen(false)} className="group flex items-center gap-2.5" dir="ltr">
            <img
              src={`${import.meta.env.BASE_URL}assets/brand/ai-u-need-symbol.png`}
              alt=""
              width={517}
              height={628}
              decoding="async"
              className="h-11 w-auto shrink-0 object-contain sm:h-12"
            />
            <span className="font-display text-base font-bold tracking-[.08em] text-white sm:text-lg">
              AI U NEED<span className="text-volt-400">.</span>
              <span className="mt-[-2px] block text-[8px] font-medium tracking-[.24em] text-steel-500">CREATIVE STUDIO</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navClass}>{ar ? 'الرئيسية' : 'Home'}</NavLink>
            <NavLink to="/portfolio" className={navClass}>{ar ? 'الأعمال' : 'Work'}</NavLink>
            <NavLink to="/contact" className={navClass}>{ar ? 'تواصل' : 'Contact'}</NavLink>
            <LanguageSwitcher />
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <LanguageSwitcher />
            <button
              aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
              onClick={() => setOpen(value => !value)}
              className="neon-control px-2 py-2 text-xs font-semibold text-white"
            >
              {open ? t('nav.close') : t('nav.menu')}
            </button>
          </div>
        </Container>
        {open && (
          <div className="px-5 py-4 md:hidden">
            <nav className="mx-auto flex max-w-6xl flex-col gap-2">
              <NavLink onClick={() => setOpen(false)} to="/" end className={navClass}>{ar ? 'الرئيسية' : 'Home'}</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/portfolio" className={navClass}>{ar ? 'الأعمال' : 'Work'}</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/contact" className={navClass}>{ar ? 'تواصل' : 'Contact'}</NavLink>
            </nav>
          </div>
        )}
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="mt-20">
        <Container className="flex flex-col gap-4 py-8 text-xs text-steel-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Mohamed Adel · AI U NEED</span>
          <span className="flex items-center gap-4">
            <span>Your Vision. Our Creative Touch.</span>
            <a
              href="https://www.instagram.com/aiuneed_0?fqnt=M3BtNzljdGN3cXI="
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="neon-control text-steel-400"
            >
              Instagram
            </a>
          </span>
        </Container>
      </footer>
    </div>
  );
}
