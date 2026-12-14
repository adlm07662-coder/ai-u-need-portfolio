import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Instagram, Linkedin, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Container from '../components/ui/Container';
import { backendReady } from '../lib/supabase';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/config';

const socialLinks = [
  {
    labelKey: 'contact.instagram',
    href: 'https://www.instagram.com/aiuneed_0?fqnt=M3BtNzljdGN3cXI=',
    Icon: Instagram,
  },
  {
    labelKey: 'contact.linkedin',
    href: 'https://www.linkedin.com/in/mohammed-adel-7ab334379?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    Icon: Linkedin,
  },
];

export default function Contact() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [statusKey, setStatusKey] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatusKey('');
    try {
      if (backendReady) {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/messages`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY!,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify(form),
        });
        if (!response.ok) throw new Error('Message request failed');
        setStatusKey('contact.sent');
      } else {
        const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name}\nEmail: ${form.email}`);
        const subject = encodeURIComponent(form.subject || t('contact.defaultSubject'));
        window.location.href = `mailto:mhmdadl8888@gmail.com?subject=${subject}&body=${body}`;
        setStatusKey('contact.emailOpened');
      }
    } catch {
      setStatusKey('contact.sendError');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container className="pb-20 pt-14 sm:pb-28 sm:pt-20">
      <div className="mb-10 sm:mb-14">
        <p className="eyebrow">{t('contact.eyebrow')}</p>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_.65fr] lg:items-end">
          <h1 className="text-[clamp(3.2rem,7.2vw,6.6rem)] font-semibold leading-[.98] tracking-[-.05em]">
            {t('contact.title')}
            <br />
            <span className="text-cyan-300">{t('contact.titleAccent')}</span>
          </h1>
          <p className="max-w-md leading-8 text-steel-300 lg:justify-self-end">{t('contact.description')}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
        <div className="contact-details">
          <p className="eyebrow">{t('contact.directEyebrow')}</p>
          <a className="contact-link mt-6" href="mailto:mhmdadl8888@gmail.com">
            <span className="contact-link-icon"><Mail size={20} aria-hidden="true" /></span>
            <span>mhmdadl8888@gmail.com</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <div className="mt-3 space-y-3">
            {socialLinks.map(({ labelKey, href, Icon }) => (
              <a
                key={labelKey}
                className="contact-link"
                href={href}
                target="_blank"
                rel="noreferrer"
              >
                <span className="contact-link-icon"><Icon size={20} aria-hidden="true" /></span>
                <span>{t(labelKey)}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <form onSubmit={submit} className="contact-form">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="form-label">
                {t('contact.name')}
                <input
                  required
                  autoComplete="name"
                  className="form-field"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder={t('contact.namePlaceholder')}
                />
              </label>
              <label className="form-label">
                {t('contact.email')}
                <input
                  required
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  className="form-field"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder={t('contact.emailPlaceholder')}
                />
              </label>
            </div>
            <label className="form-label mt-4">
              {t('contact.subject')}
              <input
                className="form-field"
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
                placeholder={t('contact.subjectPlaceholder')}
              />
            </label>
            <label className="form-label mt-4">
              {t('contact.message')}
              <textarea
                required
                rows={6}
                className="form-field resize-y"
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                placeholder={t('contact.messagePlaceholder')}
              />
            </label>
            <button
              disabled={busy}
              className="neon-control mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-volt-500 px-6 py-3.5 text-sm font-semibold text-white hover:bg-volt-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? t('contact.sending') : t('contact.send')}
            </button>
            {statusKey && (
              <p
                role="status"
                className={`mt-4 flex items-center gap-2 text-sm ${statusKey === 'contact.sendError' ? 'text-rose-300' : 'text-emerald-300'}`}
              >
                {statusKey !== 'contact.sendError' && <CheckCircle2 size={17} aria-hidden="true" />}
                {t(statusKey)}
              </p>
            )}
          </form>
        </div>
      </div>
    </Container>
  );
}
