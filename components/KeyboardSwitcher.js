import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const KeyboardSwitcher = ({ isNumeric, onToggle }) => {
  return (
    <TouchableOpacity
      style={[styles.switchButton, isNumeric && styles.numericActive]}
      onPress={onToggle}
    >
      <Ionicons 
        name={isNumeric ? "keypad" : "text"} 
        size={20} 
        color={isNumeric ? "#fff" : "#007AFF"} 
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  switchButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 10,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
  },
  numericActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
});

export default KeyboardSwitcher;
