import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ar from "./ar.json";

export const LANGUAGES = ["en", "ar"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const dirOf = (lng: string): "rtl" | "ltr" => (lng.startsWith("ar") ? "rtl" : "ltr");

function applyDocumentLanguage(lng: string) {
  const base = lng.startsWith("ar") ? "ar" : "en";
  document.documentElement.lang = base;
  document.documentElement.dir = dirOf(base);
  const brand = base === "ar" ? ar.brand : en.brand;
  document.title = `${brand.owner} × ${brand.name}`;
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, ar: { translation: ar } },
    supportedLngs: [...LANGUAGES],
    nonExplicitSupportedLngs: true,
    load: "languageOnly",
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    detection: {
      // A saved choice wins; otherwise the browser language is used.
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "ainp-lang",
      caches: ["localStorage"],
    },
  })
  .then(() => applyDocumentLanguage(i18n.resolvedLanguage ?? "en"));

i18n.on("languageChanged", applyDocumentLanguage);

export default i18n;
