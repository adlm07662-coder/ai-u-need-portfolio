import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { FileText, LockKeyhole, LogOut, Trash2, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Container from '../components/ui/Container';
import type { Project, CVRecord, Testimonial } from '../lib/supabase';
import {
  backendReady,
  deleteProject,
  deleteTestimonial,
  getCV,
  getMessages,
  getProjects,
  getTestimonials,
  getVisitCount,
  saveCV,
  saveProject,
  saveTestimonial,
  setToken,
  signIn,
  signOut,
  uploadMedia,
} from '../lib/supabase';

const categories = ['video-editing', 'photo-editing', 'logo-design', 'motion-graphics', 'product-advertisements', 'data-entry'];
const initialDraft = {
  title: '',
  category: categories[0],
  description: '',
  media_type: 'image' as 'image' | 'video',
  featured: false,
  published: true,
};

export default function Admin() {
  const { t } = useTranslation();
  const [token, setTok] = useState(localStorage.getItem('aiuneed_admin_token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [visits, setVisits] = useState(0);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(initialDraft);
  const [file, setFile] = useState<File | null>(null);
  const [cv, setCv] = useState<CVRecord | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [review, setReview] = useState({ client_name: '', role: '', quote: '', published: false });

  const refresh = useCallback(async () => {
    try {
      const [nextProjects, nextMessages, nextVisits, nextCv, nextReviews] = await Promise.all([
        getProjects(),
        getMessages(),
        getVisitCount(),
        getCV(),
        getTestimonials(false),
      ]);
      setProjects(nextProjects);
      setMessages(nextMessages);
      setVisits(nextVisits);
      setCv(nextCv);
      setReviews(nextReviews);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('admin.loadDashboardError'));
    }
  }, [t]);

  useEffect(() => {
    if (token && backendReady) void refresh();
  }, [token, refresh]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(email, password);
      setTok(localStorage.getItem('aiuneed_admin_token') || '');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('admin.loginError'));
    } finally {
      setBusy(false);
    }
  }

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError(t('admin.chooseFileError'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const mediaUrl = await uploadMedia(file);
      await saveProject({ ...draft, media_url: mediaUrl });
      setDraft(initialDraft);
      setFile(null);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('admin.uploadError'));
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(id: string) {
    if (!window.confirm(t('admin.deleteConfirm'))) return;
    try {
      await deleteProject(id);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('admin.deleteError'));
    }
  }

  async function uploadCv() {
    if (!cvFile) return;
    setBusy(true);
    setError('');
    try {
      setCv(await saveCV(cvFile));
      setCvFile(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('admin.cvUploadError'));
    } finally {
      setBusy(false);
    }
  }

  async function addTestimonial() {
    if (!review.client_name.trim() || !review.quote.trim()) return;
    setBusy(true);
    setError('');
    try {
      await saveTestimonial(review);
      setReview({ client_name: '', role: '', quote: '', published: false });
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('admin.testimonialSaveError'));
    } finally {
      setBusy(false);
    }
  }

  async function removeTestimonial(id: string) {
    if (!window.confirm(t('admin.deleteConfirm'))) return;
    try {
      await deleteTestimonial(id);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('admin.deleteError'));
    }
  }

  if (!backendReady) {
    return (
      <Container className="py-16 sm:py-24">
        <div className="admin-notice">
          <LockKeyhole size={24} aria-hidden="true" />
          <h1 className="mt-5 text-3xl font-semibold">{t('admin.setupTitle')}</h1>
          <p className="mt-4 leading-7 text-steel-300">{t('admin.setupDescription')}</p>
          <p className="mt-4 text-sm text-steel-400">{t('admin.setupNote')}</p>
        </div>
      </Container>
    );
  }

  if (!token) {
    return (
      <Container className="py-16 sm:py-24">
        <form onSubmit={login} className="admin-login">
          <span className="admin-login-icon"><LockKeyhole size={23} aria-hidden="true" /></span>
          <p className="eyebrow mt-6">{t('admin.controlRoom')}</p>
          <h1 className="mt-3 text-3xl font-semibold">{t('admin.signInTitle')}</h1>
          <p className="mt-3 text-sm leading-7 text-steel-400">{t('admin.signInDescription')}</p>
          <label className="form-label mt-7">
            {t('admin.email')}
            <input
              type="email"
              dir="ltr"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="form-field"
            />
          </label>
          <label className="form-label mt-4">
            {t('admin.password')}
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="form-field"
            />
          </label>
          {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
          <button
            disabled={busy}
            className="neon-control mt-6 min-h-12 w-full rounded-full bg-volt-500 px-5 py-3 font-semibold text-white hover:bg-volt-400 disabled:opacity-50"
          >
            {busy ? t('admin.signingIn') : t('admin.signIn')}
          </button>
        </form>
      </Container>
    );
  }

  return (
    <Container className="pb-20 pt-12 sm:pb-28 sm:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">{t('admin.controlRoom')}</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{t('admin.dashboard')}</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            void signOut();
            setToken('');
            setTok('');
          }}
          className="neon-control inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-steel-300 hover:border-white/30 hover:text-white"
        >
          <LogOut size={16} aria-hidden="true" /> {t('admin.signOut')}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-rose-300/20 bg-rose-200/[.05] px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      )}

      <div className="admin-stat-grid mt-8">
        {[
          { label: t('admin.projects'), value: projects.length },
          { label: t('admin.messages'), value: messages.length },
          { label: t('admin.visits'), value: visits.toLocaleString() },
        ].map((stat) => (
          <div key={stat.label} className="admin-stat">
            <p className="text-sm text-steel-400">{stat.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 grid gap-8 xl:grid-cols-[.8fr_1.2fr]" aria-label={t('admin.projectList')}>
        <form onSubmit={addProject} className="admin-card h-fit">
          <h2 className="text-2xl font-semibold">{t('admin.addProject')}</h2>
          <label className="form-label mt-5">
            {t('admin.projectTitle')}
            <input
              required
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              className="form-field"
            />
          </label>
          <label className="form-label mt-4">
            {t('admin.category')}
            <select
              value={draft.category}
              onChange={(event) => setDraft({ ...draft, category: event.target.value })}
              className="form-field"
            >
              {categories.map((category) => (
                <option key={category} value={category}>{t(`portfolio.categories.${category}`)}</option>
              ))}
            </select>
          </label>
          <label className="form-label mt-4">
            {t('admin.description')}
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              className="form-field resize-y"
            />
          </label>
          <label className="form-label mt-4">
            {t('admin.mediaType')}
            <select
              value={draft.media_type}
              onChange={(event) => setDraft({ ...draft, media_type: event.target.value as 'image' | 'video' })}
              className="form-field"
            >
              <option value="image">{t('admin.image')}</option>
              <option value="video">{t('admin.video')}</option>
            </select>
          </label>
          <label className="file-picker mt-4">
            <Upload size={17} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{file?.name ?? t('admin.chooseMedia')}</span>
            <input
              type="file"
              accept={draft.media_type === 'video' ? 'video/*' : 'image/*'}
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="sr-only"
            />
          </label>
          <label className="admin-checkbox mt-4">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(event) => setDraft({ ...draft, published: event.target.checked })}
            />
            {t('admin.publishNow')}
          </label>
          <button
            disabled={busy}
            className="neon-control mt-5 min-h-12 w-full rounded-full bg-volt-500 px-5 py-3 font-semibold text-white hover:bg-volt-400 disabled:opacity-50"
          >
            {busy ? t('admin.saving') : t('admin.add')}
          </button>
        </form>

        <div>
          <h2 className="text-2xl font-semibold">{t('admin.projectList')}</h2>
          <div className="mt-5 space-y-3">
            {projects.map((project) => (
              <article key={project.id} className="admin-list-item">
                <div className="admin-media-thumb">
                  {project.media_type === 'video' ? (
                    <video src={project.media_url} className="h-full w-full object-cover" preload="none" />
                  ) : (
                    <img src={project.media_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{project.title}</p>
                  <p className="mt-1 text-xs text-steel-400">
                    {t(`portfolio.categories.${project.category}`)} · {project.published ? t('admin.published') : t('admin.draft')}
                  </p>
                </div>
                <a href={project.media_url} target="_blank" rel="noreferrer" className="admin-text-link">
                  {t('admin.openMedia')}
                </a>
                <button
                  type="button"
                  onClick={() => void removeProject(project.id)}
                  className="admin-icon-button text-rose-300"
                  aria-label={t('admin.delete')}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </article>
            ))}
            {projects.length === 0 && <p className="admin-empty">{t('admin.noProjects')}</p>}
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <div>
              <section className="admin-card h-full">
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <FileText size={19} aria-hidden="true" /> {t('admin.cvManagement')}
                </h2>
                {cv && (
                  <p className="mt-4 break-words text-sm text-steel-400">
                    {t('admin.currentFile')}{' '}
                    <a className="text-cyan-300 underline underline-offset-4" href={cv.file_url} target="_blank" rel="noreferrer">
                      {cv.file_name}
                    </a>
                  </p>
                )}
                <label className="file-picker mt-5">
                  <Upload size={17} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{cvFile?.name ?? t('admin.chooseCv')}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(event) => setCvFile(event.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  disabled={!cvFile || busy}
                  onClick={() => void uploadCv()}
                  className="neon-control mt-4 rounded-full bg-volt-500 px-5 py-3 text-sm font-semibold text-white hover:bg-volt-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t('admin.uploadCv')}
                </button>
              </section>
            </div>
            <div>
              <section className="admin-card h-full">
                <h2 className="text-xl font-semibold">{t('admin.addTestimonial')}</h2>
                <input
                  placeholder={t('admin.clientName')}
                  value={review.client_name}
                  onChange={(event) => setReview({ ...review, client_name: event.target.value })}
                  className="form-field mt-4"
                />
                <input
                  placeholder={t('admin.rolePlaceholder')}
                  value={review.role}
                  onChange={(event) => setReview({ ...review, role: event.target.value })}
                  className="form-field mt-3"
                />
                <textarea
                  placeholder={t('admin.quotePlaceholder')}
                  rows={3}
                  value={review.quote}
                  onChange={(event) => setReview({ ...review, quote: event.target.value })}
                  className="form-field mt-3 resize-y"
                />
                <label className="admin-checkbox mt-3">
                  <input
                    type="checkbox"
                    checked={review.published}
                    onChange={(event) => setReview({ ...review, published: event.target.checked })}
                  />
                  {t('admin.publishTestimonial')}
                </label>
                <button
                  type="button"
                  onClick={() => void addTestimonial()}
                  disabled={busy || !review.client_name.trim() || !review.quote.trim()}
                  className="neon-control mt-4 rounded-full border border-white/20 px-5 py-3 text-sm text-white hover:border-cyan-300/50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t('admin.saveTestimonial')}
                </button>
                <div className="mt-5 space-y-2">
                  {reviews.map((item) => (
                    <article key={item.id} className="admin-review">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-white">
                          {item.client_name} · {item.published ? t('admin.published') : t('admin.draft')}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-steel-400">{item.quote}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeTestimonial(item.id)}
                        className="admin-icon-button text-rose-300"
                        aria-label={t('admin.delete')}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <section className="mt-10" aria-labelledby="messages-title">
            <h2 id="messages-title" className="text-2xl font-semibold">{t('admin.contactMessages')}</h2>
            <div className="mt-5 space-y-3">
              {messages.map((message) => (
                <article key={message.id} className="admin-message">
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong className="text-white">{message.name}</strong>
                    <a href={`mailto:${message.email}`} className="text-sm text-cyan-300">{message.email}</a>
                  </div>
                  <p className="mt-2 text-sm text-steel-300">{message.subject}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-steel-400">{message.message}</p>
                </article>
              ))}
              {messages.length === 0 && <p className="text-sm text-steel-400">{t('admin.noMessages')}</p>}
            </div>
          </section>
        </div>
      </section>
    </Container>
  );
}
