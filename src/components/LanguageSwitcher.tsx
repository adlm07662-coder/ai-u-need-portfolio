import { useTranslation } from 'react-i18next';
export default function LanguageSwitcher() {
 const { i18n, t } = useTranslation(); const ar = i18n.language.startsWith('ar');
 return <button type="button" onClick={() => i18n.changeLanguage(ar ? 'en' : 'ar')} className="neon-control language-switcher" aria-label={t('lang.label')}>{t('lang.switchTo')}</button>;
}
