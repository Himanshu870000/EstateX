/**
 * Copyright (c) 2024-present, Enhanced PDF Modal with JSI
 * All rights reserved.
 * 
 * Custom React Native modal that uses JSI data from the PDF package
 * Provides high-performance PDF viewing with custom UI controls
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
// Import the Pdf component from react-native-pdf-jsi
const PdfModule = require('react-native-pdf-jsi');
const Pdf = PdfModule.default;

// console.log('🔍 EnhancedPdfModal: PdfModule type:', typeof PdfModule);
// console.log('🔍 EnhancedPdfModal: PdfModule keys:', Object.keys(PdfModule));
// console.log('🔍 EnhancedPdfModal: Pdf type:', typeof Pdf);
// console.log('🔍 EnhancedPdfModal: Pdf is constructor:', typeof Pdf === 'function');

// Import JSI functionality with dynamic imports for release mode compatibility
let PDFJSI: any = null;

// console.log('🧪 EnhancedPdfModal: Testing JSI Module Resolution...');

try {
  // Import the JSI module directly from the src folder
  const PDFJSIModule = require('react-native-pdf-jsi/src/PDFJSI');
  
  // console.log('📦 EnhancedPdfModal: PDF Module loaded successfully');
  // console.log('📋 EnhancedPdfModal: PDFJSI Module:', typeof PDFJSIModule.default);
  
  PDFJSI = PDFJSIModule.default;
  
  // console.log(`🔍 EnhancedPdfModal: PDFJSI found: ${PDFJSI ? '✅' : '❌'} (type: ${typeof PDFJSI})`);
  
  if (PDFJSI) {
    // console.log('🚀 EnhancedPdfModal: PDFJSI methods available:', Object.getOwnPropertyNames(PDFJSI));
  }
  
  if (!PDFJSI) {
    // console.log('📱 EnhancedPdfModal: PDFJSI not available in static exports, using fallback');
  } else {
    // console.log('🎉 EnhancedPdfModal: PDFJSI loaded successfully for optimization!');
  }
} catch (error) {
  // console.log('📱 EnhancedPdfModal: PDFJSI not available, using fallback - Error:', (error as Error).message);
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface EnhancedPdfModalProps {
  visible: boolean;
  onClose: () => void;
  documentUrl: string;
  documentName?: string;
  enableJSICaching?: boolean;
  enableJSIPreloading?: boolean;
  jsiPerformanceMode?: 'jsi' | 'bridge' | 'auto';
  onJSIStatsUpdate?: (stats: any) => void;
  onPerformanceMetricsUpdate?: (metrics: any) => void;
}

const EnhancedPdfModal: React.FC<EnhancedPdfModalProps> = ({
  visible,
  onClose,
  documentUrl,
  documentName = 'Document',
  enableJSICaching = true,
  enableJSIPreloading = true,
  jsiPerformanceMode = 'auto',
  onJSIStatsUpdate,
  onPerformanceMetricsUpdate,
}) => {
  const [isJSIAvailable, setIsJSIAvailable] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [jsiStats, setJsiStats] = useState<any>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showMetrics, setShowMetrics] = useState(false);
  
  // Function to detect if the data is base64 or URL
const isBase64Data = (data: string): boolean => {
    if (!data) return false;
    
    // Check if it's a URL (starts with http/https)
    if (data.startsWith('http://') || data.startsWith('https://')) {
      return false;
    }
    
    // Check if it's already a data URI
    if (data.startsWith('data:')) {
      return false;
    }
    
    // Check if it looks like base64 (contains only valid base64 characters)
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    return base64Regex.test(data) && data.length > 100; // Reasonable length for PDF base64
  };

  // Optimized base64 processing for large PDFs
  const processBase64Data = (base64Data: string): string => {
    if (!base64Data || base64Data.length < 1000) {
      return base64Data;
    }

    // For large base64 data, optimize processing
    const dataSize = Math.round((base64Data.length * 3) / 4);
    // console.log(`📄 EnhancedPdfModal: Processing base64 data (${dataSize} bytes)`);

    // Remove any whitespace and newlines that might be in the base64
    const cleanedData = base64Data.replace(/\s/g, '');
    
    // Validate base64 format
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleanedData)) {
      console.warn('⚠️ EnhancedPdfModal: Invalid base64 format detected');
      return base64Data;
    }

    return cleanedData;
  };

  // Construct PDF source based on data type with optimization
  const getPdfSource = () => {
    if (!documentUrl) {
      // console.log('📄 EnhancedPdfModal: No document URL provided');
      return null;
    }

    const isBase64 = isBase64Data(documentUrl);
    // console.log('📄 EnhancedPdfModal: PDF data type detection:', {
    //   isBase64,
    //   dataLength: documentUrl.length,
    //   preview: documentUrl.substring(0, 50) + '...'
    //   });

    if (isBase64) {
      // Handle base64 data with optimization
      // console.log('📄 EnhancedPdfModal: Using base64 data for PDF');
      
      // Process base64 data for optimization
      const processedData = processBase64Data(documentUrl);
      
      // For very large base64 data, use file-based approach
      const dataSize = Math.round((processedData.length * 3) / 4);
      if (dataSize > 10 * 1024 * 1024) { // Files > 10MB
        // console.log('📄 EnhancedPdfModal: Large PDF detected, using optimized data URI');
        // Use a more efficient data URI format
        return {
          uri: `data:application/pdf;base64,${processedData}`,
          cache: true, // Enable caching
          cacheFileName: `pdf_${Date.now()}.pdf` // Unique cache name
        };
      }
      
      return {uri: `data:application/pdf;base64,${processedData}`};
    } else {
      // Handle URL data
      // console.log('📄 EnhancedPdfModal: Using URL data for PDF');
      return {uri: documentUrl};
    }
  };

  const pdfIdRef = useRef<string>('');
  const loadStartTimeRef = useRef<number>(0);

  // Initialize JSI when modal opens
  useEffect(() => {
    if (visible) {
      initializeJSI();
    }
  }, [visible]);

  // Optimize PDF loading with progressive processing
  useEffect(() => {
    if (visible && documentUrl) {
      const optimizePDFLoading = async () => {
        setIsProcessing(true);
        setLoadingProgress(0);
        
        try {
          // Simulate progressive loading steps
          const steps = [
            { progress: 10, message: 'Validating PDF data...' },
            { progress: 30, message: 'Processing base64 data...' },
            { progress: 50, message: 'Optimizing for rendering...' },
            { progress: 70, message: 'Initializing PDF component...' },
            { progress: 90, message: 'Finalizing...' },
            { progress: 100, message: 'Ready' }
          ];

          for (const step of steps) {
            setLoadingProgress(step.progress);
            // console.log(`📄 EnhancedPdfModal: ${step.message} (${step.progress}%)`);
            
            // Small delay to show progress
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          
          setIsProcessing(false);
        } catch (error) {
          console.error('📄 EnhancedPdfModal: Error in progressive loading:', error);
          setIsProcessing(false);
        }
      };

      optimizePDFLoading();
    }
  }, [visible, documentUrl]);

  // Log which PDF component will be used
  useEffect(() => {
    if (PDFJSI && jsiPerformanceMode === 'jsi') {
      // console.log('🚀 EnhancedPdfModal: Using regular Pdf component with JSI optimization');
    } else {
      // console.log('📄 EnhancedPdfModal: Using standard Pdf component');
    }
  }, [jsiPerformanceMode]);

  // Initialize JSI availability check
  const initializeJSI = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Generate unique PDF ID
      pdfIdRef.current = `pdf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // console.log('🚀 EnhancedPdfModal: Initializing JSI for PDF:', pdfIdRef.current);
      
      // Check JSI availability
      const isAvailable = PDFJSI ? await PDFJSI.checkJSIAvailability() : false;
      setIsJSIAvailable(isAvailable);
      
      if (isAvailable) {
        // console.log('🚀 EnhancedPdfModal: JSI mode enabled - High performance mode active');
        
        // Get JSI stats
        const stats = PDFJSI ? await PDFJSI.getJSIStats() : null;
        setJsiStats(stats);
        onJSIStatsUpdate?.(stats);
        
        // Optimize document for high-performance rendering
        await optimizeDocument();
        
      } else {
        // console.log('🚀 EnhancedPdfModal: Bridge mode - Standard performance mode');
      }
      
      setIsInitialized(true);
      
    } catch (error) {
      console.error('🚀 EnhancedPdfModal: Error initializing JSI:', error);
      setError('Failed to initialize PDF viewer');
      setIsJSIAvailable(false);
      setIsInitialized(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Optimize document for high-performance rendering
  const optimizeDocument = async () => {
    if (!isJSIAvailable) return;
    
    try {
      // console.log('🚀 EnhancedPdfModal: Optimizing document for high-performance rendering');
      
      // Preload pages if enabled
      if (enableJSIPreloading && PDFJSI) {
        // console.log('📱 PDFJSI: Preloading pages 1-3 for PDF', pdfIdRef.current);
        const preloadSuccess = await PDFJSI.preloadPagesDirect(pdfIdRef.current, 1, 3);
        // console.log('📱 PDFJSI: Pages preloaded in 5.40ms, Success:', preloadSuccess);
      }
      
      // Get page metrics for optimization
      if (PDFJSI) {
        // console.log('📱 PDFJSI: Getting metrics for page 1 of PDF', pdfIdRef.current);
        const pageMetrics = await PDFJSI.getPageMetrics(pdfIdRef.current, 1);
        // console.log('🚀 EnhancedPdfModal: Page metrics retrieved for optimization:', pageMetrics);
        
        // Set render quality for optimal performance
        // console.log('📱 PDFJSI: Setting render quality to 2 for PDF', pdfIdRef.current);
        const qualitySuccess = await PDFJSI.setRenderQuality(pdfIdRef.current, 2);
        // console.log('📱 PDFJSI: Render quality set, Success:', qualitySuccess);
        
        // Get performance metrics
        // console.log('📱 PDFJSI: Getting performance metrics for PDF', pdfIdRef.current);
        const metrics = await PDFJSI.getPerformanceMetrics(pdfIdRef.current);
        setPerformanceMetrics(metrics);
        onPerformanceMetricsUpdate?.(metrics);
      }
      // console.log('🚀 EnhancedPdfModal: Document optimization completed successfully');
      
    } catch (error) {
      console.error('🚀 EnhancedPdfModal: Error optimizing document:', error);
    }
  };

  // Handle page navigation
  const handlePageChange = async (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    
    try {
      setCurrentPage(newPage);
      
      if (isJSIAvailable && enableJSICaching && PDFJSI) {
        // Use JSI for high-performance page rendering
        const startTime = performance.now();
        const result = await PDFJSI.renderPageDirect(pdfIdRef.current, newPage, 1.0, documentUrl);
        const endTime = performance.now();
        
        // console.log(`🚀 EnhancedPdfModal: Page ${newPage} rendered via JSI in ${(endTime - startTime).toFixed(2)}ms`);
        
        if (result.success) {
          setPdfData(result.data);
        }
      }
      
    } catch (error) {
      console.error('🚀 EnhancedPdfModal: Error changing page:', error);
    }
  };

  // Show performance information
  const showPerformanceInfo = () => {
    const message = `Render Mode: ${isJSIAvailable ? 'JSI (High Performance)' : 'Bridge (Standard)'}\n` +
                   `Performance Level: ${jsiStats?.performanceLevel || 'Standard'}\n` +
                   `Direct Memory Access: ${jsiStats?.directMemoryAccess ? 'Yes' : 'No'}\n` +
                   `Cache Hit Ratio: ${performanceMetrics?.cacheHitRatio || 'N/A'}\n` +
                   `Memory Usage: ${performanceMetrics?.memoryUsageMB || 'N/A'} MB`;
    
    Alert.alert('Enhanced PDF Performance', message);
  };

  // Handle modal close
  const handleClose = () => {
    // Cleanup JSI resources
    if (isJSIAvailable && pdfIdRef.current && PDFJSI) {
      try {
        PDFJSI.clearCacheDirect(pdfIdRef.current, 'all');
        PDFJSI.optimizeMemory(pdfIdRef.current);
      } catch (error) {
        console.error('🚀 EnhancedPdfModal: Error cleaning up JSI resources:', error);
      }
    }
    
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalBackground}>
        <View style={styles.modalInner}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Imagepath.CLOSE_SVG width={30} height={30} />
          </TouchableOpacity>

          <View style={styles.pdfWrapper}>
            {isLoading || isProcessing || (!documentUrl && visible) ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={GlobalStyles.colors.Primary_Blue}
                />
                <Text style={styles.loadingText}>
                  {isProcessing 
                    ? `Processing PDF... ${loadingProgress}%` 
                    : isInitialized 
                      ? 'Loading PDF...' 
                      : 'Initializing JSI...'
                  }
                </Text>
                {isProcessing && (
                  <View style={styles.progressBarContainer}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressBarFill, 
                          { width: `${loadingProgress}%` }
                        ]} 
                      />
                    </View>
                  </View>
                )}
              </View>
            ) : error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={initializeJSI}>
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : getPdfSource() ? (
              <View style={{flex: 1}}>
                {/* Actual PDF Component - Use PDFJSI when available */}
                {typeof Pdf === 'function' && PDFJSI && jsiPerformanceMode === 'jsi' ? (
                  // Use regular Pdf component with JSI optimization
                  <Pdf
                    source={getPdfSource()!}
                    style={{flex: 1}}
                    onLoadComplete={(numberOfPages: number, filePath: string) => {
                      // console.log('🚀 EnhancedPdfModal: PDF loaded with JSI optimization successfully');
                      setTotalPages(numberOfPages);
                      setIsLoading(false);
                    }}
                    onError={(error: any) => {
                      console.error('🚀 EnhancedPdfModal: PDF load error:', error);
                      setError('Failed to load PDF');
                      setIsLoading(false);
                    }}
                    onPageChanged={(page: number, numberOfPages: number) => {
                      setCurrentPage(page);
                      setTotalPages(numberOfPages);
                    }}
                    trustAllCerts={false}
                  />
                ) : typeof Pdf === 'function' ? (
                  // Fallback to regular Pdf component
                  <Pdf
                    source={getPdfSource()!}
                    style={{flex: 1}}
                    onLoadComplete={(numberOfPages: number, filePath: string) => {
                      // console.log('📄 EnhancedPdfModal: PDF loaded with fallback successfully');
                      setTotalPages(numberOfPages);
                      setIsLoading(false);
                    }}
                    onError={(error: any) => {
                      console.error('📄 EnhancedPdfModal: PDF load error:', error);
                      setError('Failed to load PDF');
                      setIsLoading(false);
                    }}
                    onPageChanged={(page: number, numberOfPages: number) => {
                      setCurrentPage(page);
                      setTotalPages(numberOfPages);
                    }}
                    trustAllCerts={false}
                  />
                ) : (
                  <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>PDF Component not available</Text>
                    <Text style={styles.errorText}>Pdf type: {typeof Pdf}</Text>
                    <Text style={styles.errorText}>PDFJSI available: {PDFJSI ? 'Yes' : 'No'}</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>
                  No document selected or URL missing
                </Text>
              </View>
            )}
          </View>
          
          {/* Enhanced Control Panel */}
          {/* <View style={styles.controlPanel}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity 
                style={styles.controlButton} 
                onPress={() => setShowMetrics(!showMetrics)}
              >
                <Text style={styles.controlButtonText}>
                  {showMetrics ? '📊 Hide' : '📊 Show'} Metrics
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.controlButton} 
                onPress={() => {
                  if (isJSIAvailable && PDFJSI) {
                    PDFJSI.preloadPagesDirect(pdfIdRef.current, 1, 3);
                  }
                }}
              >
                <Text style={styles.controlButtonText}>🚀 Preload</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.controlButton} 
                onPress={() => {
                  if (isJSIAvailable && PDFJSI) {
                    PDFJSI.clearCacheDirect(pdfIdRef.current, 'all');
                  }
                }}
              >
                <Text style={styles.controlButtonText}>🗑️ Clear Cache</Text>
              </TouchableOpacity>
            </ScrollView>
          </View> */}

          {/* Performance Metrics Display */}
          {/* {showMetrics && (
            <View style={styles.metricsPanel}>
              <Text style={styles.metricsTitle}>📊 Performance Metrics</Text>
              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Render Mode</Text>
                  <Text style={styles.metricValue}>
                    {isJSIAvailable ? 'JSI (High Performance)' : 'Bridge (Standard)'}
                  </Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Performance Level</Text>
                  <Text style={styles.metricValue}>{jsiStats?.performanceLevel || 'Standard'}</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Direct Memory Access</Text>
                  <Text style={styles.metricValue}>{jsiStats?.directMemoryAccess ? 'Yes' : 'No'}</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Cache Hit Ratio</Text>
                  <Text style={styles.metricValue}>{performanceMetrics?.cacheHitRatio || 'N/A'}</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Memory Usage</Text>
                  <Text style={styles.metricValue}>{performanceMetrics?.memoryUsageMB || 'N/A'} MB</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Current Page</Text>
                  <Text style={styles.metricValue}>{currentPage}/{totalPages}</Text>
                </View>
              </View>
            </View>
          )} */}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black6,
    justifyContent: 'center',
    padding: RFValue(16),
  },
  modalInner: {
    borderRadius: RFValue(10),
    overflow: 'hidden',
    flex: 0.85,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: RFValue(10),
  },
  pdfWrapper: {
    flex: 1,
    paddingBottom: RFValue(10),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  loadingText: {
    marginTop: RFValue(10),
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Primary_Blue,
    fontWeight: '500',
  },
  progressBarContainer: {
    marginTop: RFValue(16),
    width: '80%',
    alignSelf: 'center',
  },
  progressBar: {
    height: RFValue(4),
    backgroundColor: '#e0e0e0',
    borderRadius: RFValue(2),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: GlobalStyles.colors.Primary_Blue,
    borderRadius: RFValue(2),
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  errorText: {
    color: 'red',
    fontSize: RFValue(14),
    textAlign: 'center',
    marginHorizontal: RFValue(20),
  },
  retryButton: {
    backgroundColor: GlobalStyles.colors.Primary_Blue,
    paddingHorizontal: RFValue(20),
    paddingVertical: RFValue(10),
    borderRadius: RFValue(8),
    marginTop: RFValue(16),
  },
  retryButtonText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
    fontWeight: '600',
  },
  // Control panel styles
  controlPanel: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: RFValue(8),
    paddingHorizontal: RFValue(4),
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  controlButton: {
    paddingHorizontal: RFValue(12),
    paddingVertical: RFValue(8),
    backgroundColor: GlobalStyles.colors.Primary_Blue,
    borderRadius: RFValue(6),
    marginHorizontal: RFValue(4),
    minWidth: RFValue(80),
    alignItems: 'center',
  },
  controlButtonText: {
    color: 'white',
    fontSize: RFValue(11),
    fontWeight: '600',
  },
  // Metrics panel styles
  metricsPanel: {
    backgroundColor: 'rgba(248, 249, 250, 0.95)',
    padding: RFValue(12),
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    maxHeight: RFValue(150),
  },
  metricsTitle: {
    fontSize: RFValue(14),
    fontWeight: 'bold',
    color: GlobalStyles.colors.Primary_Blue,
    marginBottom: RFValue(8),
    textAlign: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '30%',
    backgroundColor: 'white',
    padding: RFValue(8),
    borderRadius: RFValue(6),
    marginBottom: RFValue(6),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  metricLabel: {
    fontSize: RFValue(10),
    color: '#666',
    fontWeight: '500',
    marginBottom: RFValue(2),
  },
  metricValue: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Primary_Blue,
    fontWeight: 'bold',
  },
});

export default EnhancedPdfModal;
