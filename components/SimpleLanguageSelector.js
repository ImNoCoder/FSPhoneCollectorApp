import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActionSheetIOS,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalization } from '../localization/LocalizationContext';

const SimpleLanguageSelector = () => {
  const { currentLanguage, changeLanguage, getCurrentLanguageName } = useLocalization();

  const languages = [
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'tr', name: 'Türkçe', flag: '🇹🇷' }
  ];

  const showLanguageSelector = () => {
    if (Platform.OS === 'ios') {
      // Используем ActionSheet на iOS
      const options = languages.map(lang => `${lang.flag} ${lang.name}`);
      options.push('Cancel');
      
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: options.length - 1,
          title: 'Select Language',
        },
        (buttonIndex) => {
          if (buttonIndex < languages.length) {
            changeLanguage(languages[buttonIndex].code);
          }
        }
      );
    } else {
      // Используем Alert на Android и Web
      const buttons = languages.map(lang => ({
        text: `${lang.flag} ${lang.name}`,
        onPress: () => changeLanguage(lang.code)
      }));
      buttons.push({ text: 'Cancel', style: 'cancel' });
      
      Alert.alert('Select Language', '', buttons);
    }
  };

  const getCurrentLanguageFlag = () => {
    const currentLang = languages.find(lang => lang.code === currentLanguage);
    return currentLang ? currentLang.flag : '🌐';
  };

  return (
    <TouchableOpacity
      style={styles.languageButton}
      onPress={showLanguageSelector}
    >
      <Text style={styles.flag}>{getCurrentLanguageFlag()}</Text>
      <Text style={styles.languageButtonText}>{getCurrentLanguageName()}</Text>
      <Ionicons name="chevron-down" size={16} color="#007AFF" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  flag: {
    fontSize: 18,
    marginRight: 8,
  },
  languageButtonText: {
    marginRight: 8,
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    flex: 1,
  },
});

export default SimpleLanguageSelector;
