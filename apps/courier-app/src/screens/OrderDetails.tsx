import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export function OrderDetails({ route }: any) {
  const { orderId } = route.params || {};

  // TODO: Загрузить детали заказа из API

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Информация о заказе</Text>
        <Text style={styles.label}>Номер заказа:</Text>
        <Text style={styles.value}>#{orderId || 'N/A'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Адрес доставки</Text>
        <Text style={styles.value}>Загружается...</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Действия</Text>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Принять заказ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonSecondary]}>
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Начать доставку</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonSuccess]}>
          <Text style={styles.buttonText}>Завершить доставку</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#2E2E2E',
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#2E2E2E',
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#FF6B00',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  buttonSecondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FF6B00',
  },
  buttonSuccess: {
    backgroundColor: '#50C878',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonTextSecondary: {
    color: '#FF6B00',
  },
});
