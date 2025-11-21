import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as RNLocalize from "react-native-localize";
import AsyncStorage from "@react-native-async-storage/async-storage";
import en from "../locales/en.json";
import ar from "../locales/ar.json";

const LANGUAGE_STORAGE_KEY = '@CityPulse:language';

const resources = {
  en: { translation: en },
  ar: { translation: ar },
};

// Get initial language synchronously (will be updated after AsyncStorage loads)
const getInitialLanguage = () => {
  try {
    const locales = RNLocalize.getLocales();
    if (Array.isArray(locales) && locales.length > 0) {
      const languageCode = locales[0].languageCode;
      if (languageCode === 'ar' || languageCode.startsWith('ar')) {
        return 'ar';
      }
    }
  } catch (error) {
    console.error('Error detecting device language:', error);
  }
  return 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(), // Start with device language
    fallbackLng: 'en',
    compatibilityJSON: 'v3',
    interpolation: { escapeValue: false },
  });

// Load saved language preference and update i18n
(async () => {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'ar')) {
      i18n.changeLanguage(savedLanguage);
    } else {
      // Save current language to storage if not saved
      const currentLang = i18n.language || 'en';
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, currentLang);
    }
  } catch (error) {
    console.error('Error loading saved language:', error);
  }
})();

export default i18n;

