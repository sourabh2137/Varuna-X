import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { translations, defaultLanguage } from './translations';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: translations.en },
      mr: { translation: translations.mr },
      kn: { translation: translations.kn }
    },
    lng: defaultLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;