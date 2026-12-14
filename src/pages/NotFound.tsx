import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Container from '../components/ui/Container';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <Container className="py-28 text-center sm:py-36">
      <p className="eyebrow justify-center">404</p>
      <h1 className="mt-5 text-5xl font-semibold sm:text-7xl">{t('notFound.title')}</h1>
      <p className="mt-5 text-steel-400">{t('notFound.body')}</p>
      <Link to="/" className="neon-control mt-8 inline-flex rounded-full bg-volt-500 px-6 py-3 font-semibold text-white hover:bg-volt-400">
        {t('notFound.back')}
      </Link>
    </Container>
  );
}
