/**
 * Enhanced PDF Test Component
 * Tests the progressive loading features integrated into react-native-pdf
 */

import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Pdf from 'react-native-pdf';

interface EnhancedPdfTestProps {
  source: { uri: string };
  onClose: () => void;
}

const EnhancedPdfTest: React.FC<EnhancedPdfTestProps> = ({ source, onClose }) => {
  const pdfRef = useRef<Pdf>(null);
  const [metrics, setMetrics] = useState<any>(null);

  const handleGetMetrics = async () => {
    try {
      if (pdfRef.current) {
        const performanceMetrics = await pdfRef.current.getPerformanceMetrics();
        setMetrics(performanceMetrics);
        Alert.alert(
          'Performance Metrics',
          `Load Time: ${performanceMetrics.loadTime}ms\n` +
          `Page Count: ${performanceMetrics.pageCount}\n` +
          `Cache Hit Count: ${performanceMetrics.cacheHitCount}\n` +
          `Preloaded Pages: ${performanceMetrics.preloadedPages}\n` +
          `Cache Size: ${performanceMetrics.cacheSize}KB`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error getting performance metrics:', error);
      Alert.alert('Error', 'Failed to get performance metrics');
    }
  };

  const handleClearCache = async () => {
    try {
      if (pdfRef.current) {
        await pdfRef.current.clearCache();
        Alert.alert('Success', 'Cache cleared successfully');
      }
    } catch (error) {
      console.error('Error clearing cache:', error);
      Alert.alert('Error', 'Failed to clear cache');
    }
  };

  const handlePreloadPages = async () => {
    try {
      if (pdfRef.current) {
        await pdfRef.current.preloadPages(1, 5);
        Alert.alert('Success', 'Pages 1-5 preloaded successfully');
      }
    } catch (error) {
      console.error('Error preloading pages:', error);
      Alert.alert('Error', 'Failed to preload pages');
    }
  };

  const handleSearchText = async () => {
    try {
      if (pdfRef.current) {
        const results = await pdfRef.current.searchText('test');
        Alert.alert(
          'Search Results',
          `Found ${results.totalMatches} matches for "test"`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error searching text:', error);
      Alert.alert('Error', 'Failed to search text');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Enhanced PDF Test</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pdfContainer}>
        <Pdf
          ref={pdfRef}
          source={source}
          style={styles.pdf}
          enableCaching={true}
          enablePreloading={true}
          preloadRadius={3}
          enableTextSelection={false}
          showPerformanceMetrics={true}
          cacheSize={32768}
          renderQuality={2}
          onLoadComplete={(numberOfPages, filePath) => {
            // console.log(`Enhanced PDF loaded: ${numberOfPages} pages`);
          }}
          onPageChanged={(page, numberOfPages) => {
            // console.log(`Enhanced PDF page changed: ${page}/${numberOfPages}`);
          }}
          onError={(error) => {
            console.error('Enhanced PDF error:', error);
          }}
        />
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.button} onPress={handleGetMetrics}>
          <Text style={styles.buttonText}>Get Metrics</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={handleClearCache}>
          <Text style={styles.buttonText}>Clear Cache</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={handlePreloadPages}>
          <Text style={styles.buttonText}>Preload Pages</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={handleSearchText}>
          <Text style={styles.buttonText}>Search Text</Text>
        </TouchableOpacity>
      </View>

      {metrics && (
        <View style={styles.metricsContainer}>
          <Text style={styles.metricsTitle}>Current Metrics:</Text>
          <Text style={styles.metricsText}>Load Time: {metrics.loadTime}ms</Text>
          <Text style={styles.metricsText}>Page Count: {metrics.pageCount}</Text>
          <Text style={styles.metricsText}>Cache Hit Count: {metrics.cacheHitCount}</Text>
          <Text style={styles.metricsText}>Preloaded Pages: {metrics.preloadedPages}</Text>
          <Text style={styles.metricsText}>Cache Size: {metrics.cacheSize}KB</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#ff4444',
    borderRadius: 4,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  pdfContainer: {
    flex: 1,
    margin: 16,
  },
  pdf: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007bff',
    borderRadius: 4,
    marginBottom: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  metricsContainer: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  metricsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  metricsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});

export default EnhancedPdfTest;
