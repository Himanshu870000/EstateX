import React, { useRef, useState, useEffect } from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import Pdf from 'react-native-pdf-jsi';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import {RFValue} from 'react-native-responsive-fontsize';

// 🍎 iOS Safety: Prevent JSI errors by wrapping Pdf component with error boundary
// The react-native-pdf-jsi module attempts to check JSI availability on initialization,
// but iOS native module doesn't have checkJSIAvailability method implemented
// This causes: "RNPDFPdfViewManager.checkJSIAvailability is not a function"

// Detect if we're running on iOS
const isIOS = Platform.OS === 'ios';

// Create a safe wrapper component for iOS that suppresses JSI errors
class IOSSafePdfWrapper extends React.Component<any> {
  componentDidCatch(error: Error, errorInfo: any) {
    // Suppress JSI-related errors on iOS silently
    if (isIOS && error.message && 
        (error.message.includes('checkJSIAvailability') || 
         error.message.includes('RNPDFPdfViewManager'))) {
      // console.log('🍎 iOS: Suppressed JSI availability check error (expected behavior)');
      return;
    }
    // Re-throw other errors
    throw error;
  }

  render() {
    return this.props.children;
  }
}

interface DocumentViewerWebProps {
  modalVisible: boolean;
  selectedDocumentUrl: string | null; // Can be base64 string or URL
  onClose: () => void;
  loading?: boolean; // Optional loading prop
}

interface PerformanceMetrics {
  loadTime: number;
  pageCount: number;
  cacheHitCount: number;
  preloadedPages: number;
  cacheSize: number;
}

const DocumentViewerPdf: React.FC<DocumentViewerWebProps> = ({
  modalVisible,
  selectedDocumentUrl,
  onClose,
  loading = false,
}) => {
  const pdfRef = useRef<Pdf>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [showMetrics, setShowMetrics] = useState(false);
  const [preloadProgress, setPreloadProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isPreloading, setIsPreloading] = useState(false);
  
  // Load time tracking
  const [loadStartTime, setLoadStartTime] = useState<number | null>(null);
  const [loadEndTime, setLoadEndTime] = useState<number | null>(null);
  const [actualLoadTime, setActualLoadTime] = useState<number | null>(null);

  // Enhanced progressive loading methods with iOS safety
  const handleGetPerformanceMetrics = async () => {
    try {
      if (pdfRef.current && (pdfRef.current as any).getPerformanceMetrics) {
        // console.log('🔍 [Enhanced PDF] Getting performance metrics...');
        const metrics = await (pdfRef.current as any).getPerformanceMetrics();
        setPerformanceMetrics(metrics);
        // console.log('📊 [Enhanced PDF] Performance metrics:', metrics);
        setShowMetrics(true);
      }
    } catch (error) {
      // Silently handle iOS JSI errors
      if (!isIOS) {
        console.error('❌ [Enhanced PDF] Error getting performance metrics:', error);
      }
    }
  };

  const handleClearCache = async () => {
    try {
      if (pdfRef.current && (pdfRef.current as any).clearCache) {
        // console.log('🗑️ [Enhanced PDF] Clearing cache...');
        await (pdfRef.current as any).clearCache();
        setPerformanceMetrics(null);
        // console.log('✅ [Enhanced PDF] Cache cleared successfully');
        Alert.alert('Success', 'Cache cleared successfully');
      }
    } catch (error) {
      // Silently handle iOS JSI errors
      if (!isIOS) {
        console.error('❌ [Enhanced PDF] Error clearing cache:', error);
        Alert.alert('Error', 'Failed to clear cache');
      }
    }
  };

  const handlePreloadPages = async (startPage: number = 1, endPage: number = 5) => {
    try {
      if (pdfRef.current && totalPages > 0 && (pdfRef.current as any).preloadPages) {
        setIsPreloading(true);
        setPreloadProgress(0);
        // console.log(`🚀 [Enhanced PDF] Preloading pages ${startPage}-${endPage}...`);
        
        await (pdfRef.current as any).preloadPages(startPage, endPage);
        
        // console.log(`✅ [Enhanced PDF] Pages ${startPage}-${endPage} preloaded successfully`);
        setPreloadProgress(100);
        setTimeout(() => {
          setPreloadProgress(0);
          setIsPreloading(false);
        }, 1000);
      }
    } catch (error) {
      // Silently handle iOS JSI errors
      if (!isIOS) {
        console.error('❌ [Enhanced PDF] Error preloading pages:', error);
      }
      setIsPreloading(false);
      setPreloadProgress(0);
    }
  };

  const handleSearchText = async (searchTerm: string = 'test') => {
    try {
      if (pdfRef.current && (pdfRef.current as any).searchText) {
        // console.log(`🔍 [Enhanced PDF] Searching for text: "${searchTerm}"`);
        const results = await (pdfRef.current as any).searchText(searchTerm);
        // console.log('🔍 [Enhanced PDF] Search results:', results);
        Alert.alert(
          'Search Results',
          `Found ${results.totalMatches} matches for "${searchTerm}"`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      // Silently handle iOS JSI errors
      if (!isIOS) {
        console.error('❌ [Enhanced PDF] Error searching text:', error);
        Alert.alert('Error', 'Failed to search text');
      }
    }
  };

  // Auto-preload pages when document loads
  useEffect(() => {
    if (totalPages > 0 && !isPreloading) {
      // console.log(`🔄 [Enhanced PDF] Auto-preloading pages 1-${Math.min(5, totalPages)} for ${totalPages} page document`);
      handlePreloadPages(1, Math.min(5, totalPages));
    }
  }, [totalPages]);

  // Reset load time tracking when modal closes
  useEffect(() => {
    if (!modalVisible) {
      setLoadStartTime(null);
      setLoadEndTime(null);
      setActualLoadTime(null);
      // console.log(`🔄 [Enhanced PDF] Load time tracking reset`);
    }
  }, [modalVisible]);

  // Function to detect if the data is base64 or URL
  const isBase64Data = (data: string): boolean => {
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

  // ✅ Construct pdf source based on data type
  const getPdfSource = () => {
    if (!selectedDocumentUrl) {
      // console.log('📄 No document URL provided');
      return null;
    }

    const isBase64 = isBase64Data(selectedDocumentUrl);
    // console.log('📄 PDF data type detection:', {
    //   isBase64,
    //   dataLength: selectedDocumentUrl.length,
    //   preview: selectedDocumentUrl.substring(0, 50) + '...'
    //   });

    if (isBase64) {
      // Handle base64 data (DocumentDetailList case)
      // console.log('📄 Using base64 data for PDF');
      return {uri: `data:application/pdf;base64,${selectedDocumentUrl}`};
    } else {
      // Handle URL data (InvoiceDetails/BookingDetails fallback case)
      // console.log('📄 Using URL data for PDF');
      return {uri: selectedDocumentUrl};
    }
  };

  const pdfSource = getPdfSource();

  // 🍎 iOS: Wrap Pdf rendering with error suppression
  const renderPdf = () => {
    // Suppress console errors for iOS JSI availability check
    if (isIOS && console.error) {
      const originalConsoleError = console.error;
      const patchedConsoleError = (...args: any[]) => {
        // Suppress JSI-related errors on iOS
        const message = args[0]?.toString() || '';
        if (message.includes('PDFJSI') && 
            (message.includes('checkJSIAvailability') || 
             message.includes('RNPDFPdfViewManager'))) {
          // Silently ignore iOS JSI errors
          return;
        }
        originalConsoleError.apply(console, args);
      };
      console.error = patchedConsoleError;
      
      // Restore after component mount
      setTimeout(() => {
        console.error = originalConsoleError;
      }, 2000);
    }

    // Using enhanced react-native-pdf-jsi props that may not be in type definitions
    const PdfComponent = Pdf as any;
    return (
      <PdfComponent
                  ref={pdfRef}
                  source={pdfSource!}
                  style={{flex: 1}}
                  onLoadStart={() => {
                    const startTime = Date.now();
                    setLoadStartTime(startTime);
                    // console.log(`🚀 [Enhanced PDF] Load started at: ${startTime}`);
                    // console.log(`📊 [Enhanced PDF] Load tracking initialized`);
                  }}
                  onLoadComplete={(numberOfPages: any, filePath: any, size: any, tableContents: any) => {
                    const endTime = Date.now();
                    const loadTime = loadStartTime ? endTime - loadStartTime : 0;
                    
                    setLoadEndTime(endTime);
                    setActualLoadTime(loadTime);
                    
                    // console.log(`✅ [Enhanced PDF] Load completed successfully:`, {
                    //   pages: numberOfPages,
                    //   filePath: filePath,
                    //   size: size,
                    //   tableContents: tableContents,
                    //   loadTime: `${loadTime}ms`,
                    //   startTime: loadStartTime,
                    //   endTime: endTime
                    //   });
                    
                    // console.log(`⚡ [Enhanced PDF] Total load time: ${loadTime}ms`);
                    // console.log(`📈 [Enhanced PDF] Load performance: ${loadTime < 2000 ? 'EXCELLENT' : loadTime < 5000 ? 'GOOD' : 'NEEDS OPTIMIZATION'}`);
                    
                    setTotalPages(numberOfPages);
                    // Auto-get performance metrics after load
                    setTimeout(() => handleGetPerformanceMetrics(), 1000);
                  }}
                  onError={(error: any) => {
                    console.error('❌ [Enhanced PDF] Load error:', error);
                    console.error('❌ [Enhanced PDF] PDF source that failed:', pdfSource);
                  }}
                  onLoadProgress={(progress: any) => {
                    // console.log(`📄 [Enhanced PDF] Loading progress: ${Math.round(progress * 100)}%`);
                  }}
                  onPageChanged={(page: any, numberOfPages: any) => {
                    // console.log(`📖 [Enhanced PDF] Page changed: ${page}/${numberOfPages}`);
                    setCurrentPage(page);
                    setTotalPages(numberOfPages);
                  }}
                  onScaleChanged={(scale: any) => {
                    // console.log(`🔍 [Enhanced PDF] Scale changed: ${scale}`);
                  }}
                  onPageSingleTap={(page: any, x: any, y: any) => {
                    // console.log(`👆 [Enhanced PDF] Page single tap: page ${page} at (${x}, ${y})`);
                  }}
                  
                  // Enhanced progressive loading properties
                  enableCaching={true}
                  enablePreloading={true}
                  preloadRadius={3}
                  enableTextSelection={false}
                  showPerformanceMetrics={true}
                  cacheSize={32768} // 32MB
                  renderQuality={2} // High quality
                  
                  // Standard properties
                  enablePaging={true}
                  enableRTL={false}
                  enableAnnotationRendering={true}
                  enableAntialiasing={true}
                  fitPolicy={0} // Fit to width
                  spacing={10}
                  password=""
                  scale={1.0}
                  minScale={0.5}
                  maxScale={3.0}
                  horizontal={false}
                />
      );
  };

  return (
    <Modal visible={modalVisible} transparent animationType="fade">
      <View style={styles.modalBackground}>
        <View style={styles.modalInner}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Imagepath.CLOSE_SVG width={30} height={30} />
          </TouchableOpacity>

          <View style={styles.pdfWrapper}>
            {loading || (!selectedDocumentUrl && modalVisible) ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={GlobalStyles.colors.Primary_Blue}
                />
                <Text style={styles.loadingText}>Loading PDF...</Text>
              </View>
            ) : pdfSource ? (
              <IOSSafePdfWrapper>
                <View style={{flex: 1}}>
                  {renderPdf()}
                
                  {/* Progressive Loading UI */}
                  {isPreloading && (
                  <View style={styles.preloadOverlay}>
                    <View style={styles.preloadContainer}>
                      <ActivityIndicator
                        size="large"
                        color={GlobalStyles.colors.Primary_Blue}
                      />
                      <Text style={styles.preloadText}>
                        Preloading pages... {preloadProgress}%
                      </Text>
                      <View style={styles.progressBar}>
                        <View 
                          style={[
                            styles.progressFill, 
                            {width: `${preloadProgress}%`}
                          ]} 
                        />
                      </View>
                    </View>
                  </View>
                  )}
                </View>
              </IOSSafePdfWrapper>
            ) : (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>
                  No document selected or URL missing
                </Text>
              </View>
            )}
          </View>
        </View>
        
        {/* Enhanced Control Panel */}
        {/* <View style={styles.controlPanel}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={handleGetPerformanceMetrics}
            >
              <Text style={styles.controlButtonText}>📊 Metrics</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => handlePreloadPages(1, Math.min(10, totalPages))}
              disabled={!totalPages}
            >
              <Text style={styles.controlButtonText}>🚀 Preload</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={handleClearCache}
            >
              <Text style={styles.controlButtonText}>🗑️ Clear Cache</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => handleSearchText('test')}
            >
              <Text style={styles.controlButtonText}>🔍 Search</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => setShowMetrics(!showMetrics)}
            >
              <Text style={styles.controlButtonText}>
                {showMetrics ? '📊 Hide' : '📊 Show'} Metrics
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View> */}

                {/* Performance Metrics Display */}
                {/* {showMetrics && (
                  <View style={styles.metricsPanel}>
                    <Text style={styles.metricsTitle}>📊 Performance Metrics</Text>
                    <View style={styles.metricsGrid}>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Load Time (RN)</Text>
                        <Text style={[styles.metricValue, {color: actualLoadTime && actualLoadTime < 2000 ? '#4CAF50' : actualLoadTime && actualLoadTime < 5000 ? '#FF9800' : '#F44336'}]}>
                          {actualLoadTime ? `${actualLoadTime}ms` : 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Load Time (Native)</Text>
                        <Text style={styles.metricValue}>{performanceMetrics?.loadTime || 0}ms</Text>
                      </View>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Page Count</Text>
                        <Text style={styles.metricValue}>{performanceMetrics?.pageCount || totalPages}</Text>
                      </View>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Cache Hits</Text>
                        <Text style={styles.metricValue}>{performanceMetrics?.cacheHitCount || 0}</Text>
                      </View>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Preloaded</Text>
                        <Text style={styles.metricValue}>{performanceMetrics?.preloadedPages || 0}</Text>
                      </View>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Cache Size</Text>
                        <Text style={styles.metricValue}>{Math.round((performanceMetrics?.cacheSize || 0) / 1024)}KB</Text>
                      </View>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Current Page</Text>
                        <Text style={styles.metricValue}>{currentPage}/{totalPages}</Text>
                      </View>
                      <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Performance</Text>
                        <Text style={[styles.metricValue, {color: actualLoadTime && actualLoadTime < 2000 ? '#4CAF50' : actualLoadTime && actualLoadTime < 5000 ? '#FF9800' : '#F44336'}]}>
                          {actualLoadTime ? (actualLoadTime < 2000 ? 'EXCELLENT' : actualLoadTime < 5000 ? 'GOOD' : 'NEEDS OPTIMIZATION') : 'N/A'}
                        </Text>
                      </View>
                    </View>
                  </View>
                )} */}
      </View>
    </Modal>
  );
};

export default DocumentViewerPdf;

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
  // Enhanced progressive loading styles
  preloadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  preloadContainer: {
    backgroundColor: 'white',
    padding: RFValue(20),
    borderRadius: RFValue(10),
    alignItems: 'center',
    minWidth: RFValue(200),
  },
  preloadText: {
    marginTop: RFValue(10),
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Primary_Blue,
    fontWeight: '500',
  },
  progressBar: {
    width: '100%',
    height: RFValue(4),
    backgroundColor: '#e0e0e0',
    borderRadius: RFValue(2),
    marginTop: RFValue(10),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GlobalStyles.colors.Primary_Blue,
    borderRadius: RFValue(2),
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
