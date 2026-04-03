import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './locales/en.json';
import ur from './locales/ur.json';
import hi from './locales/hi.json';

const LANGUAGE_KEY = 'settings_language';

const resources = {
  en: { translation: en },
  ur: { translation: ur },
  hi: { translation: hi },
};

/**
 * Initialize i18next for the AIReminder system.
 * Detects system locale and persists user preferences locally.
 */
export const initI18n = async () => {
  const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
  const systemLocale = Localization.getLocales()[0].languageCode;

  await i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: savedLanguage || systemLocale || 'en',
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false, // react already safes from xss
      },
    });
};

export default i18n;
