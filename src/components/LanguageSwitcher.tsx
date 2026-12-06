import { useTranslation } from 'react-i18next';
export default function LanguageSwitcher() {
 const { i18n, t } = useTranslation(); const ar = i18n.language.startsWith('ar');
 return <button onClick={() => i18n.changeLanguage(ar ? 'en' : 'ar')} className="neon-control px-2 py-2 text-xs font-semibold text-steel-300 hover:text-white" aria-label={t('lang.label')}>{ar ? 'EN' : 'عربي'}</button>;
}
