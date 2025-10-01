/**
 * Enhanced PDF Debug Logger Component
 * Provides detailed logging and debugging for progressive loading features
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';

interface DebugLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
  data?: any;
}

interface EnhancedPdfDebugLoggerProps {
  isVisible: boolean;
  onClose: () => void;
  logs: DebugLogEntry[];
}

const EnhancedPdfDebugLogger: React.FC<EnhancedPdfDebugLoggerProps> = ({
  isVisible,
  onClose,
  logs,
}) => {
  const [filter, setFilter] = useState<'all' | 'info' | 'success' | 'warning' | 'error'>('all');

  const filteredLogs = logs.filter(log => filter === 'all' || log.level === filter);

  const getLogIcon = (level: string) => {
    switch (level) {
      case 'info': return 'ℹ️';
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '📝';
    }
  };

  const getLogColor = (level: string) => {
    switch (level) {
      case 'info': return GlobalStyles.colors.Primary_Blue;
      case 'success': return '#28a745';
      case 'warning': return '#ffc107';
      case 'error': return '#dc3545';
      default: return '#6c757d';
    }
  };

  if (!isVisible) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔍 Enhanced PDF Debug Logger</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        {(['all', 'info', 'success', 'warning', 'error'] as const).map((level) => (
          <TouchableOpacity
            key={level}
            style={[
              styles.filterButton,
              filter === level && styles.activeFilterButton
            ]}
            onPress={() => setFilter(level)}
          >
            <Text style={[
              styles.filterButtonText,
              filter === level && styles.activeFilterButtonText
            ]}>
              {getLogIcon(level)} {level.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.logsContainer} showsVerticalScrollIndicator={true}>
        {filteredLogs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No logs to display</Text>
          </View>
        ) : (
          filteredLogs.map((log) => (
            <View key={log.id} style={styles.logEntry}>
              <View style={styles.logHeader}>
                <Text style={styles.logIcon}>{getLogIcon(log.level)}</Text>
                <Text style={[styles.logLevel, { color: getLogColor(log.level) }]}>
                  {log.level.toUpperCase()}
                </Text>
                <Text style={styles.logTimestamp}>{log.timestamp}</Text>
              </View>
              <Text style={styles.logMessage}>{log.message}</Text>
              {log.data && (
                <Text style={styles.logData}>
                  {typeof log.data === 'object' ? JSON.stringify(log.data, null, 2) : String(log.data)}
                </Text>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Total logs: {logs.length} | Showing: {filteredLogs.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    zIndex: 9999,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: RFValue(16),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  title: {
    fontSize: RFValue(16),
    fontWeight: 'bold',
    color: 'white',
  },
  closeButton: {
    padding: RFValue(8),
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    borderRadius: RFValue(4),
  },
  closeButtonText: {
    color: 'white',
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: RFValue(8),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  filterButton: {
    paddingHorizontal: RFValue(12),
    paddingVertical: RFValue(6),
    marginRight: RFValue(8),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: RFValue(4),
  },
  activeFilterButton: {
    backgroundColor: GlobalStyles.colors.Primary_Blue,
  },
  filterButtonText: {
    color: 'white',
    fontSize: RFValue(10),
    fontWeight: '500',
  },
  activeFilterButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  logsContainer: {
    flex: 1,
    padding: RFValue(8),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: RFValue(20),
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: RFValue(14),
  },
  logEntry: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: RFValue(12),
    marginBottom: RFValue(8),
    borderRadius: RFValue(6),
    borderLeftWidth: 4,
    borderLeftColor: GlobalStyles.colors.Primary_Blue,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: RFValue(4),
  },
  logIcon: {
    fontSize: RFValue(12),
    marginRight: RFValue(6),
  },
  logLevel: {
    fontSize: RFValue(10),
    fontWeight: 'bold',
    marginRight: RFValue(8),
  },
  logTimestamp: {
    fontSize: RFValue(9),
    color: 'rgba(255, 255, 255, 0.6)',
  },
  logMessage: {
    color: 'white',
    fontSize: RFValue(12),
    marginBottom: RFValue(4),
  },
  logData: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: RFValue(10),
    fontFamily: 'monospace',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: RFValue(6),
    borderRadius: RFValue(4),
  },
  footer: {
    padding: RFValue(12),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: RFValue(12),
    textAlign: 'center',
  },
});

export default EnhancedPdfDebugLogger;
