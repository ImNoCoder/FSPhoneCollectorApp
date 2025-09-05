import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Share,
  StyleSheet,
  Modal,
  FlatList,
  TextInput
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useLocalization } from '../localization/LocalizationContext';

const DataManager = ({ records, onRecordsUpdate }) => {
  const { t } = useLocalization();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRecords = records.filter(record =>
    record.voucherNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.phoneNumber.includes(searchQuery)
  );

  const exportData = async () => {
    if (records.length === 0) {
      Alert.alert(t('noDataToExport'), t('noDataToExportMessage'));
      return;
    }

    try {
      // Формируем CSV данные
      const csvHeader = 'Номер ваучера,Номер телефона,Дата и время\n';
      const csvData = records.map(record => 
        `${record.voucherNumber},${record.phoneNumber},"${new Date(record.timestamp).toLocaleString('ru-RU')}"`
      ).join('\n');
      
      const fullCsv = csvHeader + csvData;

      // Используем Share API для экспорта
      await Share.share({
        message: fullCsv,
        title: t('exportTitle')
      });
    } catch (error) {
      console.error('Ошибка экспорта:', error);
      Alert.alert(t('errorTitle'), t('exportError'));
    }
  };

  const clearAllData = () => {
    Alert.alert(
      t('deleteAllTitle'),
      t('deleteAllMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('delete'), 
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('voucherRecords');
              onRecordsUpdate([]);
              Alert.alert(t('successTitle'), t('allDataDeleted'));
            } catch (error) {
              Alert.alert(t('errorTitle'), t('deleteError'));
            }
          }
        }
      ]
    );
  };

  const deleteRecord = (recordId) => {
    Alert.alert(
      'Удалить запись?',
      'Эта запись будет удалена навсегда.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedRecords = records.filter(record => record.id !== recordId);
              await AsyncStorage.setItem('voucherRecords', JSON.stringify(updatedRecords));
              onRecordsUpdate(updatedRecords);
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось удалить запись');
            }
          }
        }
      ]
    );
  };

  const renderRecord = ({ item }) => (
    <View style={styles.recordItem}>
      <View style={styles.recordContent}>
        <Text style={styles.recordVoucher}>{t('voucherPrefix')} {item.voucherNumber}</Text>
        <Text style={styles.recordPhone}>{t('phonePrefix')} {item.phoneNumber}</Text>
        <Text style={styles.recordTime}>
          {new Date(item.timestamp).toLocaleString()}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteRecord(item.id)}
      >
        <Ionicons name="trash" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.managerButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="list" size={20} color="#fff" />
          <Text style={styles.buttonText}>{t('allRecords')} ({records.length})</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.exportButton}
          onPress={exportData}
        >
          <Ionicons name="share" size={20} color="#fff" />
          <Text style={styles.buttonText}>{t('export')}</Text>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('allRecordsTitle')}</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <FlatList
            data={filteredRecords}
            renderItem={renderRecord}
            keyExtractor={item => item.id}
            style={styles.recordsList}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {searchQuery ? t('recordsNotFound') : t('noRecords')}
              </Text>
            }
          />

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearAllData}
            >
              <Ionicons name="trash" size={20} color="#fff" />
              <Text style={styles.buttonText}>{t('clearAll')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  managerButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
    justifyContent: 'center',
  },
  exportButton: {
    backgroundColor: '#FF9500',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingTop: 50,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  searchContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  recordsList: {
    flex: 1,
    padding: 20,
  },
  recordItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  recordContent: {
    flex: 1,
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
  deleteButton: {
    padding: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 50,
  },
  modalFooter: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  clearButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default DataManager;
