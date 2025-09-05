import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { translations } from './translations';

const LocalizationContext = createContext();

export const useLocalization = () => {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
};

// Получение языка устройства
const getDeviceLanguage = () => {
  let deviceLanguage = 'en'; // По умолчанию английский
  
  try {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      // Пытаемся использовать expo-localization
      try {
        const Localization = require('expo-localization');
        if (Localization && Localization.locale) {
          deviceLanguage = Localization.locale.split('-')[0];
        } else if (Localization && Localization.getLocales) {
          const locales = Localization.getLocales();
          if (locales && locales.length > 0) {
            deviceLanguage = locales[0].languageCode || 'en';
          }
        }
      } catch (localizationError) {
        console.warn('expo-localization not available:', localizationError.message);
        // Fallback для мобильных устройств
        deviceLanguage = 'en';
      }
    } else {
      // Для веб-браузера
      if (typeof navigator !== 'undefined' && navigator.language) {
        deviceLanguage = navigator.language.split('-')[0];
      }
    }
  } catch (error) {
    console.warn('Error detecting device language:', error);
    deviceLanguage = 'en';
  }
  
  // Проверяем, поддерживается ли язык
  if (!translations[deviceLanguage]) {
    deviceLanguage = 'en';
  }
  
  return deviceLanguage;
};

export const LocalizationProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('selectedLanguage');
      if (savedLanguage && translations[savedLanguage]) {
        setCurrentLanguage(savedLanguage);
      } else {
        // Если нет сохраненного языка, используем язык устройства
        const deviceLanguage = getDeviceLanguage();
        setCurrentLanguage(deviceLanguage);
      }
    } catch (error) {
      console.warn('Error loading saved language:', error);
      const deviceLanguage = getDeviceLanguage();
      setCurrentLanguage(deviceLanguage);
    } finally {
      setIsLoading(false);
    }
  };

  const changeLanguage = async (languageCode) => {
    if (translations[languageCode]) {
      setCurrentLanguage(languageCode);
      try {
        await AsyncStorage.setItem('selectedLanguage', languageCode);
      } catch (error) {
        console.warn('Error saving language preference:', error);
      }
    }
  };

  const t = (key) => {
    return translations[currentLanguage]?.[key] || translations['en'][key] || key;
  };

  const getAvailableLanguages = () => {
    return [
      { code: 'ru', name: 'Русский', flag: '🇷🇺' },
      { code: 'en', name: 'English', flag: '🇺🇸' },
      { code: 'tr', name: 'Türkçe', flag: '🇹🇷' }
    ];
  };

  const getCurrentLanguageName = () => {
    const languages = getAvailableLanguages();
    const current = languages.find(lang => lang.code === currentLanguage);
    return current ? current.name : 'English';
  };

  const value = {
    currentLanguage,
    changeLanguage,
    t,
    getAvailableLanguages,
    getCurrentLanguageName,
    isLoading
  };

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
};
