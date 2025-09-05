import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  Keyboard,
  SafeAreaView,
  ScrollView,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import DataManager from './components/DataManager';
import { LocalizationProvider, useLocalization } from './localization/LocalizationContext';
import SimpleLanguageSelector from './components/SimpleLanguageSelector';
import CountryCodeButtons from './components/CountryCodeButtons';
import KeyboardSwitcher from './components/KeyboardSwitcher';

// Безопасная проверка доступности BarCodeScanner
let BarCodeScanner = null;
try {
  const BarcodeModule = require('expo-barcode-scanner');
  BarCodeScanner = BarcodeModule.BarCodeScanner;
} catch (error) {
  console.warn('BarCodeScanner not available:', error.message);
}

function VoucherCollectorApp() {
  const { t } = useLocalization();
  const [voucherNumber, setVoucherNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [savedRecords, setSavedRecords] = useState([]);
  const [isVoucherNumeric, setIsVoucherNumeric] = useState(true); // По умолчанию числовая клавиатура для ваучеров
  
  const voucherInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  useEffect(() => {
    getBarCodeScannerPermissions();
    loadSavedRecords();
    
    // Автофокус на поле ваучера при запуске
    setTimeout(() => {
      if (voucherInputRef.current) {
        voucherInputRef.current.focus();
      }
    }, 100);
  }, []);

  const getBarCodeScannerPermissions = async () => {
    if (!BarCodeScanner) {
      setHasPermission(false);
      return;
    }
    try {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    } catch (error) {
      console.warn('Error requesting camera permissions:', error);
      setHasPermission(false);
    }
  };

  const loadSavedRecords = async () => {
    try {
      const records = await AsyncStorage.getItem('voucherRecords');
      if (records) {
        setSavedRecords(JSON.parse(records));
      }
    } catch (error) {
      console.error('Ошибка загрузки записей:', error);
    }
  };

  const saveRecord = async () => {
    if (!voucherNumber.trim()) {
      Alert.alert(t('errorTitle'), t('enterVoucher'));
      return;
    }
    
    if (!phoneNumber.trim()) {
      Alert.alert(t('errorTitle'), t('enterPhone'));
      return;
    }

    const newRecord = {
      id: Date.now().toString(),
      voucherNumber: voucherNumber.trim(),
      phoneNumber: phoneNumber.trim(),
      timestamp: new Date().toISOString()
    };

    try {
      const updatedRecords = [...savedRecords, newRecord];
      await AsyncStorage.setItem('voucherRecords', JSON.stringify(updatedRecords));
      setSavedRecords(updatedRecords);
      
      // Очистка полей после сохранения
      setVoucherNumber('');
      setPhoneNumber('');
      
      Alert.alert(t('successTitle'), t('recordSaved'), [
        { text: t('ok'), onPress: () => {
          // Возвращаем фокус на поле ваучера
          setTimeout(() => {
            if (voucherInputRef.current) {
              voucherInputRef.current.focus();
            }
          }, 100);
        }}
      ]);
    } catch (error) {
      Alert.alert(t('errorTitle'), 'Не удалось сохранить запись');
      console.error('Ошибка сохранения:', error);
    }
  };

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    setVoucherNumber(data);
    setShowScanner(false);
    
    // Переводим фокус на поле телефона
    setTimeout(() => {
      if (phoneInputRef.current) {
        phoneInputRef.current.focus();
      }
    }, 100);
  };

  const openScanner = () => {
    if (!BarCodeScanner) {
      Alert.alert(t('scannerUnavailable'), t('scannerUnavailableMessage'));
      return;
    }
    if (hasPermission === null) {
      getBarCodeScannerPermissions();
      return;
    }
    if (hasPermission === false) {
      Alert.alert(t('cameraPermissionTitle'), t('cameraPermissionMessage'));
      return;
    }
    setScanned(false);
    setShowScanner(true);
  };

  const formatPhoneNumber = (text) => {
    // Разрешаем только цифры и знак + в начале
    let cleaned = text.replace(/[^\d+]/g, '');
    
    // Если есть +, он должен быть только в начале
    if (cleaned.includes('+')) {
      const plusIndex = cleaned.indexOf('+');
      if (plusIndex === 0) {
        // + в начале - оставляем его и все цифры после
        cleaned = '+' + cleaned.substring(1).replace(/\+/g, '');
      } else {
        // + не в начале - убираем все +
        cleaned = cleaned.replace(/\+/g, '');
      }
    }
    
    return cleaned;
  };

  const handlePhoneChange = (text) => {
    const formatted = formatPhoneNumber(text);
    setPhoneNumber(formatted);
  };

  const handleCountryCodeSelect = (newValue) => {
    setPhoneNumber(newValue);
    // Фокусируемся на поле телефона для продолжения ввода
    if (phoneInputRef.current) {
      phoneInputRef.current.focus();
    }
  };

  const toggleVoucherKeyboard = () => {
    setIsVoucherNumeric(!isVoucherNumeric);
    // Сохраняем фокус на поле ваучера
    setTimeout(() => {
      if (voucherInputRef.current) {
        voucherInputRef.current.focus();
      }
    }, 100);
  };

  // Функция для эмуляции сканирования (только для тестирования)
  const simulateBarcodeScan = () => {
    const testCodes = ['VOUCHER001', 'TEST123', '1234567890', 'ABC-DEF-GHI'];
    const randomCode = testCodes[Math.floor(Math.random() * testCodes.length)];
    handleBarCodeScanned({ type: 'code128', data: randomCode });
  };

  if (showScanner && BarCodeScanner) {
    return (
      <View style={styles.scannerContainer}>
        <StatusBar barStyle="light-content" />
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.scannerOverlay}>
          <View style={styles.scannerFrame} />
          <Text style={styles.scannerText}>
            {t('scannerTitle')}
          </Text>
          <TouchableOpacity
            style={styles.closeScannerButton}
            onPress={() => setShowScanner(false)}
          >
            <Text style={styles.closeScannerText}>{t('closeScanner')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('appTitle')}</Text>
          <Text style={styles.subtitle}>
            {t('recordsCount')}: {savedRecords.length}
          </Text>
          <SimpleLanguageSelector />
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('voucherLabel')}</Text>
            <View style={styles.inputWithButton}>
              <TextInput
                ref={voucherInputRef}
                style={[styles.input, styles.voucherInput]}
                value={voucherNumber}
                onChangeText={setVoucherNumber}
                placeholder={t('voucherPlaceholder')}
                autoCapitalize={isVoucherNumeric ? "none" : "characters"}
                keyboardType={isVoucherNumeric ? "numeric" : "default"}
                returnKeyType="next"
                onSubmitEditing={() => {
                  if (phoneInputRef.current) {
                    phoneInputRef.current.focus();
                  }
                }}
              />
              <KeyboardSwitcher 
                isNumeric={isVoucherNumeric}
                onToggle={toggleVoucherKeyboard}
              />
              <TouchableOpacity
                style={[styles.scanButton, !BarCodeScanner && styles.scanButtonDisabled]}
                onPress={openScanner}
              >
                <Ionicons 
                  name={BarCodeScanner ? "camera" : "camera-outline"} 
                  size={24} 
                  color="#fff" 
                />
              </TouchableOpacity>
              {!BarCodeScanner && (
                <TouchableOpacity
                  style={styles.testButton}
                  onPress={simulateBarcodeScan}
                >
                  <Ionicons name="flash" size={20} color="#FF9500" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('phoneLabel')}</Text>
            <TextInput
              ref={phoneInputRef}
              style={styles.input}
              value={phoneNumber}
              onChangeText={handlePhoneChange}
              placeholder={t('phonePlaceholder')}
              keyboardType="phone-pad"
              returnKeyType="done"
              onSubmitEditing={saveRecord}
            />
            <CountryCodeButtons 
              onCodeSelect={handleCountryCodeSelect}
              currentValue={phoneNumber}
            />
          </View>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={saveRecord}
          >
            <Ionicons name="save" size={20} color="#fff" style={styles.saveIcon} />
            <Text style={styles.saveButtonText}>{t('saveButton')}</Text>
          </TouchableOpacity>
          
          <DataManager 
            records={savedRecords} 
            onRecordsUpdate={setSavedRecords}
          />
        </View>

        {savedRecords.length > 0 && (
          <View style={styles.recordsSection}>
            <Text style={styles.recordsTitle}>{t('lastRecords')}</Text>
            {savedRecords.slice(-5).reverse().map((record) => (
              <View key={record.id} style={styles.recordItem}>
                <Text style={styles.recordVoucher}>
                  {t('voucherPrefix')} {record.voucherNumber}
                </Text>
                <Text style={styles.recordPhone}>
                  {t('phonePrefix')} {record.phoneNumber}
                </Text>
                <Text style={styles.recordTime}>
                  {new Date(record.timestamp).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <LocalizationProvider>
      <VoucherCollectorApp />
    </LocalizationProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputWithButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  voucherInput: {
    flex: 1,
    marginRight: 8,
  },
  scanButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanButtonDisabled: {
    backgroundColor: '#999',
  },
  testButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#FF9500',
  },
  saveButton: {
    backgroundColor: '#34C759',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  saveIcon: {
    marginRight: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  scannerContainer: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },
  scannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'transparent',
  },
  scannerText: {
    color: '#fff',
    fontSize: 18,
    marginTop: 20,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 5,
  },
  closeScannerButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    padding: 15,
    marginTop: 30,
  },
  closeScannerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  recordsSection: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  recordsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  recordItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
    marginBottom: 10,
  },
  recordVoucher: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  recordPhone: {
    fontSize: 16,
    color: '#666',
    marginTop: 2,
  },
  recordTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
});