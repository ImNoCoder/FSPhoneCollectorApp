import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet
} from 'react-native';

const CountryCodeButtons = ({ onCodeSelect, currentValue }) => {
  const countryCodes = [
    { code: '+7', name: 'RU/KZ', flag: '🇷🇺' },
    { code: '+375', name: 'BY', flag: '🇧🇾' }
  ];

  const handleCodePress = (code) => {
    let newValue = code;
    
    if (currentValue) {
      if (currentValue.startsWith('+')) {
        // Если уже есть код страны, заменяем его
        const numberPart = currentValue.replace(/^\+\d+/, '');
        newValue = code + numberPart;
      } else {
        // Если нет кода страны, добавляем в начало
        newValue = code + currentValue;
      }
    }
    
    onCodeSelect(newValue);
  };

  return (
    <View style={styles.container}>
      {countryCodes.map((country, index) => (
        <TouchableOpacity
          key={country.code}
          style={[
            styles.codeButton,
            currentValue?.startsWith(country.code) && styles.activeCodeButton,
            index === 0 && styles.firstButton
          ]}
          onPress={() => handleCodePress(country.code)}
        >
          <Text style={styles.flag}>{country.flag}</Text>
          <Text style={[
            styles.codeText,
            currentValue?.startsWith(country.code) && styles.activeCodeText
          ]}>
            {country.code}
          </Text>
          <Text style={styles.nameText}>{country.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 8,
  },
  codeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  firstButton: {
    marginRight: 8,
  },
  activeCodeButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  flag: {
    fontSize: 16,
    marginRight: 4,
  },
  codeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 4,
  },
  activeCodeText: {
    color: '#fff',
  },
  nameText: {
    fontSize: 12,
    color: '#666',
  },
});

export default CountryCodeButtons;
