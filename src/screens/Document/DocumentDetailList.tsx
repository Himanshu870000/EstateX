import React, { useContext, useEffect, useState, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Modal,
  Text,
  ActivityIndicator,
  Platform,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Linking,
  Image,
} from 'react-native';
import Imagepath from '../../Utils/imagepath';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { RFValue } from 'react-native-responsive-fontsize';
import { WebView } from 'react-native-webview';
import { wp } from '../../Utils/Responsive';
import DocumentViewerWeb from '../../ReusableComponents/DocumentViewerWeb';
import { ThemeContext } from '../../theme/ThemeProvider';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../../screens/SplashScreen';
import {
  getSapDocument,
  getSapDocumentList,
  uploadTDSDocument,
} from '../../redux/Slices/authSlice/thunk';
import DropDown from '../../ReusableComponents/DropDown';
import RNFetchBlob from 'react-native-blob-util';
import DocumentViewerPdf from '../../ReusableComponents/DocumentViewerPdf';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import { pick, keepLocalCopy } from '@react-native-documents/picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
// 🚀 Enhanced PDF JSI Integration with Release Build Safety
// Test module resolution with detailed logging and fallback handling
let PDFJSI: any = null;
let usePDFJSI: any = null;
let isReleaseBuild = false;

console.log('🧪 Testing JSI Module Resolution...');

// Detect release build environment
try {
  // Check if we're in a release build by looking for development indicators
  isReleaseBuild = !__DEV__ && !(global as any).__DEV__;
  console.log(`🏗️ Build Environment: ${isReleaseBuild ? 'RELEASE' : 'DEBUG'}`);
} catch (error) {
  isReleaseBuild = true; // Assume release if we can't determine
  console.log('🏗️ Build Environment: UNKNOWN (assuming RELEASE)');
}

try {
  const pdfModule = require('react-native-pdf');

  console.log('📦 PDF Module loaded successfully');
  console.log('📋 Available exports:', Object.keys(pdfModule));

  // Test different ways to access JSI modules
  PDFJSI = pdfModule.PDFJSI || pdfModule.default?.PDFJSI;
  usePDFJSI = pdfModule.usePDFJSI || pdfModule.default?.usePDFJSI;

  console.log(
    `🔍 PDFJSI found: ${PDFJSI ? '✅' : '❌'} (type: ${typeof PDFJSI})`,
  );
  console.log(
    `🔍 usePDFJSI found: ${usePDFJSI ? '✅' : '❌'
    } (type: ${typeof usePDFJSI})`,
  );

  if (PDFJSI) {
    console.log(
      '🚀 PDFJSI methods available:',
      Object.getOwnPropertyNames(PDFJSI),
    );
  }

  if (!PDFJSI || !usePDFJSI) {
    console.log(
      '📱 JSI: PDFJSI not available in static exports, using fallback',
    );
  } else {
    console.log('🎉 JSI: PDFJSI modules loaded successfully!');
  }
} catch (error) {
  console.log(
    '📱 JSI: PDFJSI not available, using fallback - Error:',
    (error as Error).message,
  );
}

// 🚀 Release Build Safety: Create fallback JSI functions
if (isReleaseBuild && (!PDFJSI || !usePDFJSI)) {
  console.log(
    '🛡️ RELEASE BUILD: Creating JSI fallback functions for stability',
  );

  // Create a safe fallback PDFJSI object
  PDFJSI = {
    checkJSIAvailability: async () => {
      console.log('🛡️ JSI Fallback: checkJSIAvailability called');
      return false;
    },
    getJSIStats: async () => {
      console.log('🛡️ JSI Fallback: getJSIStats called');
      return {
        version: '1.0.0-fallback',
        performanceLevel: 'FALLBACK',
        directMemoryAccess: false,
        bridgeOptimized: false,
        jsiEnabled: false,
        availableMethods: 0,
        buildDate: '2024-01-01',
        isFallback: true,
      };
    },
    renderPageDirect: async () => {
      console.log('🛡️ JSI Fallback: renderPageDirect called');
      return { success: false, error: 'JSI not available in release build' };
    },
    getPageMetrics: async () => {
      console.log('🛡️ JSI Fallback: getPageMetrics called');
      return { success: false, error: 'JSI not available in release build' };
    },
    preloadPagesDirect: async () => {
      console.log('🛡️ JSI Fallback: preloadPagesDirect called');
      return false;
    },
    getCacheMetrics: async () => {
      console.log('🛡️ JSI Fallback: getCacheMetrics called');
      return { success: false, error: 'JSI not available in release build' };
    },
    clearCacheDirect: async () => {
      console.log('🛡️ JSI Fallback: clearCacheDirect called');
      return false;
    },
    optimizeMemory: async () => {
      console.log('🛡️ JSI Fallback: optimizeMemory called');
      return false;
    },
    searchTextDirect: async () => {
      console.log('🛡️ JSI Fallback: searchTextDirect called');
      return [];
    },
    getPerformanceMetrics: async () => {
      console.log('🛡️ JSI Fallback: getPerformanceMetrics called');
      return { success: false, error: 'JSI not available in release build' };
    },
    setRenderQuality: async () => {
      console.log('🛡️ JSI Fallback: setRenderQuality called');
      return false;
    },
  };

  // Create a safe fallback usePDFJSI hook
  usePDFJSI = (options: any) => {
    console.log(
      '🛡️ JSI Fallback: usePDFJSI hook called with options:',
      options,
    );
    return {
      isJSIAvailable: false,
      isInitialized: true, // Mark as initialized to prevent infinite loading
      renderPage: () =>
        Promise.resolve({
          success: false,
          error: 'JSI not available in release build',
        }),
      getPageMetrics: () =>
        Promise.resolve({
          success: false,
          error: 'JSI not available in release build',
        }),
      preloadPages: () => Promise.resolve(false),
      searchText: () => Promise.resolve([]),
      getCacheMetrics: () =>
        Promise.resolve({
          success: false,
          error: 'JSI not available in release build',
        }),
      clearCache: () => Promise.resolve(false),
      optimizeMemory: () => Promise.resolve(false),
      setRenderQuality: () => Promise.resolve(false),
      updatePerformanceMetrics: () => { },
      getPerformanceHistory: () => [],
      clearPerformanceHistory: () => { },
      createPDFInstance: () => Promise.resolve('fallback'),
      removePDFInstance: () => { },
      getPDFInstances: () => [],
    };
  };

  console.log(
    '🛡️ JSI Fallback: Created safe fallback functions for release build',
  );
}

import EnhancedPdfModal from '../../ReusableComponents/EnhancedPdfModal';
import usePDFCache from '../../hooks/usePDFCache';
import FastImage from 'react-native-fast-image';

const TABS = ['My Documents', 'Property Documents', 'TDS'];

const DocumentDetailList = ({ route }: any) => {
  const [activeTab, setActiveTab] = useState('My Documents');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(
    null,
  );
  const [loading, setLoading] = useState(false); // for PDF fetch
  const [loadingDocs, setLoadingDocs] = useState(true); // for docs list fetch
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null); // track which doc is loading
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  // 🚀 JSI Integration States
  const [jsiPerformanceMode, setJsiPerformanceMode] = useState<
    'auto' | 'jsi' | 'bridge'
  >('auto');
  const [jsiStats, setJsiStats] = useState<any>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<any>(null);
  const [jsiInitializationComplete, setJsiInitializationComplete] =
    useState(false);

  // 🚀 PDF Cache Integration
  const {
    isCached: isPDFCached,
    getCachedPDF,
    cachePDF,
    getCacheStats,
    isReady: isCacheReady,
  } = usePDFCache({
    enableCache: true,
    autoCache: true,
    cacheTimeout: 5000,
  });

  // TDS Upload States
  const [selectedTDSFile, setSelectedTDSFile] = useState<any>(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceNumberError, setInvoiceNumberError] = useState('');
  const [uploadingTDS, setUploadingTDS] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [tdsModalVisible, setTdsModalVisible] = useState(false);
  

  // TextInput ref for proper focus management
  const invoiceNumberRef = useRef<TextInput>(null);

  // Abort controller for cleanup
  const abortControllerRef = useRef<AbortController | null>(null);
  // Separate abort controller for document list requests
  const documentListAbortControllerRef = useRef<AbortController | null>(null);

  // 🚀 JSI Hook Integration with Fallback
  const jsiHookResult = usePDFJSI
    ? usePDFJSI({
      autoInitialize: true,
      enablePerformanceTracking: true,
      enableCaching: true,
      maxCacheSize: 200,
    })
    : {
      isJSIAvailable: false,
      isInitialized: false,
      renderPage: () =>
        Promise.resolve({ success: false, error: 'JSI not available' }),
      getPageMetrics: () =>
        Promise.resolve({ success: false, error: 'JSI not available' }),
      preloadPages: () => Promise.resolve(false),
      searchText: () => Promise.resolve([]),
      getCacheMetrics: () =>
        Promise.resolve({ success: false, error: 'JSI not available' }),
      clearCache: () => Promise.resolve(false),
      optimizeMemory: () => Promise.resolve(false),
      setRenderQuality: () => Promise.resolve(false),
      updatePerformanceMetrics: () => { },
      getPerformanceHistory: () => [],
      clearPerformanceHistory: () => { },
      createPDFInstance: () => Promise.resolve('fallback'),
      removePDFInstance: () => { },
      getPDFInstances: () => [],
    };

  const {
    isJSIAvailable,
    isInitialized,
    renderPage,
    getPageMetrics,
    preloadPages,
    searchText,
    getCacheMetrics,
    clearCache,
    optimizeMemory,
    setRenderQuality,
    updatePerformanceMetrics,
    getPerformanceHistory,
    clearPerformanceHistory,
    createPDFInstance,
    removePDFInstance,
    getPDFInstances,
  } = jsiHookResult;

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const dispatch = useAppDispatch();
  const {
    SapDocumentList,
    userInfo,
    tdsUploadLoading,
    tdsUploadError,
    tdsUploadSuccess,
  } = useSelector((state: any) => state.user);
  const dashboardData = useSelector((state: any) => state.user.dashboardData);
  const projects = dashboardData?.projects_data || [];

  const documentsData = route.params;
  const propertyDocuments =
    documentsData?.item?.documents?.property_documents || [];

  // Dummy PDF base64 data for testing
  const dummyPdfBase64 = `JVBERi0xLjQKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKL01lZGlhQm94IFswIDAgNTk1IDg0Ml0KPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovUmVzb3VyY2VzIDw8Ci9Gb250IDw8Ci9GMSA0IDAgUgo+Pgo+PgovQ29udGVudHMgNSAwIFIKPj4KZW5kb2JqCjQgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggNDQKPj4Kc3RyZWFtCkJUCi9GMSAxMiBUZgo3MiA3MjAgVGQKKFRlc3QgUERGKSBUagoKRVQKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYKMDAwMDAwMDAwOSAwMDAwMCBuCjAwMDAwMDAwNTggMDAwMDAgbgowMDAwMDAwMTE1IDAwMDAwIG4KMDAwMDAwMDI3NCAwMDAwMCBuCjAwMDAwMDA1MjQgMDAwMDAgbgp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMSAwIFIKPj4Kc3RhcnR4cmVmCjYxNwolJUVPRg==`;

  // Dummy documents for testing
  const dummyDocuments = [
    {
      id: 1,
      FileName: 'Test Document 1.pdf',
      SalesDocument: '3000004349',
      DocumentType: 'S01',
      Content: dummyPdfBase64,
      hasContent: true,
      contentSize: dummyPdfBase64.length,
      estimatedFileSize: Math.round((dummyPdfBase64.length * 3) / 4),
    },
    {
      id: 2,
      FileName: 'Test Document 2.pdf',
      SalesDocument: '3000004350',
      DocumentType: 'S02',
      Content: dummyPdfBase64,
      hasContent: true,
      contentSize: dummyPdfBase64.length,
      estimatedFileSize: Math.round((dummyPdfBase64.length * 3) / 4),
    },
    {
      id: 3,
      FileName: 'Test Document 3.pdf',
      SalesDocument: '3000004351',
      DocumentType: 'S03',
      Content: dummyPdfBase64,
      hasContent: true,
      contentSize: dummyPdfBase64.length,
      estimatedFileSize: Math.round((dummyPdfBase64.length * 3) / 4),
    },
  ];

  // ✅ Normalize SAP docs
  const sapDocs = Array.isArray(
    SapDocumentList?.BookingDocumentListSet?.BookingDocumentList,
  )
    ? SapDocumentList.BookingDocumentListSet.BookingDocumentList
    : SapDocumentList?.BookingDocumentListSet?.BookingDocumentList
      ? [SapDocumentList.BookingDocumentListSet.BookingDocumentList]
      : [];

  // const documents = activeTab === 'My Documents' ? sapDocs : propertyDocuments;
  // Use documents from documentsData as fallback if SapDocumentList is not available
  const fallbackDocuments = documentsData?.item?.documents?.my_documents || [];

  const documents =
    activeTab === 'My Documents'
      ? sapDocs.length > 0
        ? sapDocs
        : fallbackDocuments
      : propertyDocuments;

  // Debug logging for document list
  useEffect(() => {
    console.log(
      '📌 DocumentDetailList: SapDocumentList state changed:',
      SapDocumentList,
    );
    console.log('📌 DocumentDetailList: sapDocs normalized:', sapDocs);
    console.log('📌 DocumentDetailList: fallbackDocuments:', fallbackDocuments);
    console.log('📌 DocumentDetailList: final documents:', documents);
    console.log('📌 DocumentDetailList: loadingDocs state:', loadingDocs);
  }, [SapDocumentList, sapDocs, fallbackDocuments, documents, loadingDocs]);

  // Debug logging for PDF modal
  useEffect(() => {
    console.log('📌 DocumentDetailList: PDF Modal state changed:', {
      modalVisible,
      selectedDocumentUrl,
      isJSIAvailable,
      isInitialized,
    });
  }, [modalVisible, selectedDocumentUrl, isJSIAvailable, isInitialized]);

  // 🚀 JSI Initialization and Performance Monitoring
  useEffect(() => {
    const initializeJSI = async () => {
      console.log('🚀 DocumentDetailList: JSI initialization check:', {
        isInitialized,
        isJSIAvailable,
        hasPDFJSI: !!PDFJSI,
      });

      if (isInitialized) {
        if (isJSIAvailable && PDFJSI) {
          console.log(
            '🚀 DocumentDetailList: JSI initialized successfully - High performance mode enabled!',
          );

          try {
            // Get JSI statistics
            const stats = await PDFJSI.getJSIStats();
            setJsiStats(stats);

            // Set performance mode based on JSI availability
            setJsiPerformanceMode('jsi');

            console.log('🚀 DocumentDetailList: JSI Stats:', {
              version: stats?.version,
              performanceLevel: stats?.performanceLevel,
              directMemoryAccess: stats?.directMemoryAccess,
              bridgeOptimized: stats?.bridgeOptimized,
            });
          } catch (error) {
            console.error(
              '🚀 DocumentDetailList: Error getting JSI stats:',
              error,
            );
            setJsiPerformanceMode('bridge');
          }
        } else {
          console.log(
            '🚀 DocumentDetailList: JSI not available - Using bridge mode',
          );
          setJsiPerformanceMode('bridge');
        }

        // Mark JSI initialization as complete (whether JSI is available or not)
        setJsiInitializationComplete(true);
      } else {
        console.log('🚀 DocumentDetailList: JSI still initializing...');
        setJsiPerformanceMode('auto');
      }
    };

    initializeJSI();
  }, [isInitialized, isJSIAvailable, PDFJSI]);

  // 🚀 Fallback JSI Detection - Check directly if JSI is available
  useEffect(() => {
    const checkJSIDirectly = async () => {
      if (!isInitialized && PDFJSI) {
        try {
          console.log(
            '🚀 DocumentDetailList: Checking JSI availability directly...',
          );
          const isAvailable = await PDFJSI.checkJSIAvailability();

          if (isAvailable) {
            console.log(
              '🚀 DocumentDetailList: JSI detected directly - Setting to JSI mode',
            );
            setJsiPerformanceMode('jsi');

            // 🧪 Test JSI functionality
            await testJSIFunctionality();
          } else {
            console.log(
              '🚀 DocumentDetailList: JSI not available directly - Setting to bridge mode',
            );
            setJsiPerformanceMode('bridge');
          }

          // Mark JSI initialization as complete
          setJsiInitializationComplete(true);
        } catch (error) {
          console.log(
            '🚀 DocumentDetailList: JSI check failed - Using bridge mode',
          );
          setJsiPerformanceMode('bridge');
          setJsiInitializationComplete(true);
        }
      }
    };

    // Run after a short delay to allow for hook initialization
    const timer = setTimeout(checkJSIDirectly, 1000);
    return () => clearTimeout(timer);
  }, [PDFJSI]);

  // 🧪 Test JSI functionality
  const testJSIFunctionality = async () => {
    if (!PDFJSI) return;

    try {
      console.log('🧪 Testing JSI functionality...');

      // Test 1: Get JSI stats
      const stats = await PDFJSI.getJSIStats();
      console.log('🧪 JSI Stats test:', stats);

      // Test 2: Test individual methods
      const methods = [
        'renderPageDirect',
        'getPageMetrics',
        'preloadPagesDirect',
        'getCacheMetrics',
        'clearCacheDirect',
        'optimizeMemory',
        'searchTextDirect',
        'getPerformanceMetrics',
        'setRenderQuality',
      ];

      for (const method of methods) {
        const methodExists = typeof PDFJSI[method] === 'function';
        console.log(
          `🧪 JSI Method ${method}: ${methodExists ? '✅ Available' : '❌ Missing'
          }`,
        );
      }

      console.log('🧪 JSI functionality test completed successfully!');
    } catch (error) {
      console.log(
        '🧪 JSI functionality test failed:',
        (error as Error).message,
      );
    }
  };

  // API calling logic for document list with abort controller
  useEffect(() => {
    if (documentsData?.item?.SapId) {
      setLoadingDocs(true);

      // Create new abort controller specifically for document list requests
      const documentListAbortController = new AbortController();
      documentListAbortControllerRef.current = documentListAbortController;

      console.log(
        '📌 DocumentDetailList: Starting document list fetch (thunk has built-in retry)',
      );
      console.log('📌 DocumentDetailList: SapId:', documentsData.item.SapId);

      // Add a small delay to prevent race conditions
      const timeoutId = setTimeout(() => {
        // Use thunk directly - it has built-in retry mechanism with abort signal
        dispatch(
          getSapDocumentList({
            documentNumber: documentsData.item.SapId,
            signal: documentListAbortController.signal,
          }),
        )
          .unwrap()
          .then((result: any) => {
            console.log(
              '📌 DocumentDetailList: Document list fetch successful:',
              result,
            );
            setLoadingDocs(false);
          })
          .catch((error: any) => {
            console.error(
              '📌 DocumentDetailList: Document list fetch failed:',
              error,
            );
            setLoadingDocs(false);
          })
          .finally(() => {
            // Only clear the ref if it's still the same controller
            if (
              documentListAbortControllerRef.current ===
              documentListAbortController
            ) {
              documentListAbortControllerRef.current = null;
            }
          });
      }, 100); // Small delay to prevent race conditions

      // Cleanup function - only abort on component unmount
      return () => {
        clearTimeout(timeoutId);
        if (
          documentListAbortControllerRef.current === documentListAbortController
        ) {
          console.log(
            '📌 DocumentDetailList: Aborting document list fetch on component unmount',
          );
          documentListAbortControllerRef.current.abort();
          documentListAbortControllerRef.current = null;
        }
      };
    } else {
      console.log(
        '📌 DocumentDetailList: No SapId available, skipping document list fetch',
      );
      setLoadingDocs(false);
    }
  }, [documentsData?.item?.SapId]);

  // Monitor TDS upload state changes
  // useEffect(() => {
  //   if (tdsUploadSuccess) {
  //     // Alert.alert('Success', 'TDS document uploaded successfully!');
  //   }
  //   if (tdsUploadError) {
  //     Alert.alert('Error', `Failed to upload TDS document: ${tdsUploadError}`);
  //   }
  // }, [tdsUploadSuccess, tdsUploadError]);

  // 🚀 JSI Performance Management Functions (simplified for production)
  const handleOptimizeMemory = async () => {
    try {
      if (isJSIAvailable) {
        console.log('🚀 JSI: Optimizing memory for all PDF instances');

        // Get all PDF instances and optimize memory for each
        const instances = getPDFInstances();
        let optimizedCount = 0;

        for (const instance of instances) {
          try {
            await optimizeMemory(instance.id);
            optimizedCount++;
          } catch (error) {
            console.warn(
              `🚀 JSI: Failed to optimize memory for ${instance.id}:`,
              error,
            );
          }
        }

        // Clear performance history to free up memory
        clearPerformanceHistory();

        console.log(
          `🚀 JSI: Memory optimization completed for ${optimizedCount} instances`,
        );
      }
    } catch (error) {
      console.error('🚀 Error optimizing memory:', error);
    }
  };

  // Cleanup function to handle TextInput focus and abort controllers on unmount
  useEffect(() => {
    return () => {
      // Ensure TextInput is properly blurred when component unmounts
      if (invoiceNumberRef.current) {
        invoiceNumberRef.current.blur();
      }

      // Abort any pending requests
      if (abortControllerRef.current) {
        console.log(
          '📌 DocumentDetailList: Aborting requests on component unmount',
        );
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      // Abort document list requests
      if (documentListAbortControllerRef.current) {
        console.log(
          '📌 DocumentDetailList: Aborting document list requests on component unmount',
        );
        documentListAbortControllerRef.current.abort();
        documentListAbortControllerRef.current = null;
      }

      // 🚀 Cleanup JSI instances
      if (isJSIAvailable) {
        try {
          console.log('🚀 JSI: Cleaning up PDF instances on component unmount');
          const instances = getPDFInstances();
          instances.forEach((instance: any) => {
            removePDFInstance(instance.id);
          });
        } catch (error) {
          console.warn('🚀 JSI: Error cleaning up PDF instances:', error);
        }
      }

      // Reset loading states
      setLoadingDocId(null);
    };
  }, [isJSIAvailable, getPDFInstances, removePDFInstance]);

  // Cleanup when screen loses focus (user navigates away)
  useFocusEffect(
    React.useCallback(() => {
      // Screen focused - reset any error states
      setPermissionDenied(false);

      return () => {
        // Screen unfocused - cleanup (but don't abort document list requests)
        console.log('📌 DocumentDetailList: Screen lost focus, cleaning up');

        // Only abort individual document fetch requests, not the document list request
        // The document list request should persist across focus changes

        // Reset loading states (but keep document list loading state)
        setLoading(false);
        setLoadingDocId(null);
        setUploadingTDS(false);
        setCheckingPermissions(false);
      };
    }, []),
  );

  // Check available settings URLs on mount (for debugging)
  useEffect(() => {
    if (Platform.OS === 'ios') {
      // checkAvailableSettingsUrls();
    }
  }, []);

  const handleToggle = async (index: number, item: any) => {
    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;
    const pdfId = `pdf_${DocumentNumber}_${DocumentType}`;

    // 🚀 Step 1: Check local file cache first (FASTEST - ~50-100ms)
    if (isCacheReady) {
      try {
        console.log('📄 Checking file cache for document:', {
          documentNumber: DocumentNumber,
          documentType: DocumentType,
          fileName: item.FileName,
        });

        const cachedData = await getCachedPDF(DocumentNumber, DocumentType);
        if (cachedData) {
          console.log(
            '🚀 PDF Cache: Cache HIT! Loading from local storage (~50-100ms)',
          );

          // 🚀 If JSI is available, create PDF instance and preload pages for better performance
          if (isJSIAvailable && jsiPerformanceMode === 'jsi') {
            try {
              console.log(
                '🚀 JSI: Creating PDF instance and preloading pages for cached document',
              );

              // Create PDF instance for tracking
              createPDFInstance(pdfId, {
                documentNumber: DocumentNumber,
                documentType: DocumentType,
                fileName: item.FileName,
                source: 'cache',
              });

              // Preload first few pages for faster rendering
              await preloadPages(pdfId, 1, 3);

              // Get page metrics for optimization
              const metrics = await getPageMetrics(pdfId, 1);
              console.log(
                '🚀 JSI: Page metrics retrieved for cached document:',
                metrics,
              );

              // Update performance metrics
              await updatePerformanceMetrics(pdfId);
            } catch (jsiError) {
              console.warn(
                '🚀 JSI: Preloading failed for cached document:',
                jsiError,
              );
            }
          }

          setSelectedDocumentUrl(cachedData);
          setModalVisible(true);
          return;
        } else {
          console.log(
            '📄 PDF Cache: Cache MISS for document:',
            DocumentNumber,
            DocumentType,
          );
        }
      } catch (cacheError) {
        console.warn('⚠️ PDF Cache: Error checking cache:', cacheError);
      }
    }

    // 🚀 Step 2: Check if document already has Content field with base64 data (MEDIUM - ~200ms)
    if (
      item.Content &&
      typeof item.Content === 'string' &&
      item.Content.length > 100
    ) {
      console.log('📄 Using cached Content field for document:', {
        documentNumber: DocumentNumber,
        documentType: DocumentType,
        contentSize: item.Content.length,
        fileName: item.FileName,
        performanceMode: jsiPerformanceMode,
      });

      // 🚀 Cache this data for future use
      if (isCacheReady) {
        try {
          await cachePDF(
            DocumentNumber,
            DocumentType,
            item.FileName,
            item.Content,
          );
          console.log('📄 PDF Cache: Cached Content field data for future use');
        } catch (cacheError) {
          console.warn(
            '⚠️ PDF Cache: Failed to cache Content field data:',
            cacheError,
          );
        }
      }

      // 🚀 If JSI is available, create PDF instance and preload pages for better performance
      if (isJSIAvailable && jsiPerformanceMode === 'jsi') {
        try {
          console.log(
            '🚀 JSI: Creating PDF instance and preloading pages for enhanced performance',
          );

          // Create PDF instance for tracking
          createPDFInstance(pdfId, {
            documentNumber: DocumentNumber,
            documentType: DocumentType,
            fileName: item.FileName,
            source: 'content_field',
          });

          // Preload first few pages for faster rendering
          await preloadPages(pdfId, 1, 3);

          // Get page metrics for optimization
          const metrics = await getPageMetrics(pdfId, 1);
          console.log('🚀 JSI: Page metrics retrieved:', metrics);

          // Update performance metrics
          await updatePerformanceMetrics(pdfId);
        } catch (jsiError) {
          console.warn(
            '🚀 JSI: Preloading failed, continuing with standard flow:',
            jsiError,
          );
        }
      }

      setSelectedDocumentUrl(item.Content);
      setModalVisible(true);
      return;
    }

    // If no Content field, fetch document via API (thunk has built-in retry)
    setLoadingDocId(DocumentType); // mark which doc is loading
    setLoading(true);
    console.log('📄 Fetching document via API (thunk has built-in retry):', {
      documentNumber: DocumentNumber,
      documentType: DocumentType,
      performanceMode: jsiPerformanceMode,
    });

    // Create abort controller for this specific document fetch
    const documentAbortController = new AbortController();
    abortControllerRef.current = documentAbortController;

    // Use thunk directly - it has built-in retry mechanism with abort signal
    dispatch(
      getSapDocument({
        documentNumber: DocumentNumber,
        documentType: DocumentType,
        signal: documentAbortController.signal,
      }),
    )
      .unwrap()
      .then(async (res: any) => {
        // Check if request was aborted
        if (documentAbortController.signal.aborted) {
          console.log('📌 Document fetch was aborted, ignoring result');
          return;
        }

        console.log('📄 Document fetch successful:', {
          documentNumber: res.documentNumber,
          documentType: res.documentType,
          fileName: res.fileName,
          base64Length: res.pdfBase64?.length,
          isFallback: res.isFallback,
          performanceMode: jsiPerformanceMode,
        });

        // 🚀 Cache the fetched PDF data for future use (SLOWEST - ~19 seconds, but cached for next time)
        if (isCacheReady && res.pdfBase64 && !res.isFallback) {
          try {
            await cachePDF(
              DocumentNumber,
              DocumentType,
              res.fileName,
              res.pdfBase64,
            );
            console.log(
              '📄 PDF Cache: Successfully cached API-fetched PDF for future use',
            );
          } catch (cacheError) {
            console.warn(
              '⚠️ PDF Cache: Failed to cache API-fetched PDF:',
              cacheError,
            );
          }
        }

        // 🚀 If JSI is available, optimize the document for high performance
        if (isJSIAvailable && jsiPerformanceMode === 'jsi' && res.pdfBase64) {
          try {
            console.log(
              '🚀 JSI: Optimizing document for high-performance rendering',
            );

            // Create PDF instance for tracking
            createPDFInstance(pdfId, {
              documentNumber: DocumentNumber,
              documentType: DocumentType,
              fileName: res.fileName,
              base64Length: res.pdfBase64.length,
              source: 'api',
            });

            // Preload first few pages for faster subsequent access
            await preloadPages(pdfId, 1, 3);

            // Get page metrics for optimization
            const metrics = await getPageMetrics(pdfId, 1);
            console.log(
              '🚀 JSI: Page metrics retrieved for optimization:',
              metrics,
            );

            // Set optimal render quality based on document size
            const documentSize = res.pdfBase64.length;
            const renderQuality = documentSize > 1000000 ? 2 : 3; // Lower quality for large docs
            await setRenderQuality(pdfId, renderQuality);

            // Update performance metrics
            await updatePerformanceMetrics(pdfId);

            console.log('🚀 JSI: Document optimization completed successfully');
          } catch (jsiError) {
            console.warn(
              '🚀 JSI: Document optimization failed, continuing with standard flow:',
              jsiError,
            );
          }
        }

        setSelectedDocumentUrl(res.pdfBase64);
        setModalVisible(true);
        setLoadingDocId(null);
        setLoading(false);

        // Show warning if this is a fallback PDF
        if (res.isFallback) {
          Alert.alert(
            'Document Notice',
            'The original document is currently unavailable. A placeholder document has been generated. Please contact support if you need the actual document.',
            [{ text: 'OK' }],
          );
        }
      })
      .catch((err: any) => {
        // Check if request was aborted
        if (documentAbortController.signal.aborted) {
          console.log('📌 Document fetch was aborted, ignoring error');
          return;
        }

        console.error('Error fetching document:', err);
        setLoadingDocId(null);
        setLoading(false);

        // Show user-friendly error message
        let errorMessage = 'Unable to load document. Please try again later.';

        if (err.message) {
          if (err.message.includes('500')) {
            errorMessage =
              'Document service is temporarily unavailable. Please try again in a few minutes.';
          } else if (err.message.includes('404')) {
            errorMessage =
              'Document not found. Please contact support if this issue persists.';
          } else if (err.message.includes('401')) {
            errorMessage =
              'Authentication error. Please log out and log back in.';
          } else if (err.message.includes('timeout')) {
            errorMessage =
              'Request timed out. Please check your internet connection and try again.';
          } else if (err.message.includes('content-type')) {
            errorMessage =
              'Document format error. The server returned an unexpected response.';
          } else if (
            err.message.includes('aborted') ||
            err.name === 'AbortError'
          ) {
            console.log('📌 Document fetch was aborted by user navigation');
            return; // Don't show error for aborted requests
          }
        }

        Alert.alert('Error', errorMessage);
      })
      .finally(() => {
        // Clear abort controller reference
        if (abortControllerRef.current === documentAbortController) {
          abortControllerRef.current = null;
        }
      });
  };

  // TDS Upload Functions
  const validateInvoiceNumber = (number: string) => {
    if (number.trim() === '') {
      setInvoiceNumberError('');
      return false;
    }
    setInvoiceNumberError('');
    return true;
  };

  const isInvoiceNumberValid = (number: string) => {
    const isValid = number.trim() !== '';
    console.log('🔍 Invoice validation:', { number, isValid });
    return isValid;
  };

  // Helper function to check available settings URLs (for debugging)
  const checkAvailableSettingsUrls = async () => {
    if (Platform.OS === 'ios') {
      const urls = [
        'app-settings:',
        'App-Prefs:root=Privacy&path=PHOTOS',
        'App-Prefs:root=Privacy',
        'App-Prefs:root=General',
      ];

      console.log('Checking available settings URLs:');
      for (const url of urls) {
        try {
          const canOpen = await Linking.canOpenURL(url);
          console.log(`${url}: ${canOpen ? 'Available' : 'Not available'}`);
        } catch (error: any) {
          console.log(`${url}: Error checking - ${error.message}`);
        }
      }
    }
  };

  // Helper function to open iOS Settings
  const openIOSSettings = async () => {
    try {
      if (Platform.OS === 'ios') {
        // Try multiple approaches to open settings
        const settingsUrls = [
          'app-settings:', // App-specific settings (iOS 8+)
          'App-Prefs:root=Privacy&path=PHOTOS', // Direct to Photos privacy (iOS 10+)
          'App-Prefs:root=Privacy', // Privacy settings (iOS 10+)
          'App-Prefs:root=General', // General settings (iOS 10+)
        ];

        for (const url of settingsUrls) {
          try {
            const canOpen = await Linking.canOpenURL(url);
            if (canOpen) {
              await Linking.openURL(url);
              console.log(`Successfully opened settings with URL: ${url}`);
              return;
            }
          } catch (urlError: any) {
            console.log(`Failed to open URL ${url}:`, urlError);
            continue;
          }
        }

        // If all URLs fail, show manual instructions
        Alert.alert(
          'Open Settings Manually',
          'Please go to:\n\nSettings > Privacy & Security > Photos\n\nThen find "Ramky" and enable photo access.',
          [
            { text: 'OK' },
            {
              text: 'Try Again',
              onPress: () => {
                // Try one more time with a simpler approach
                Linking.openURL('App-Prefs:root=General').catch(() => {
                  console.log('Final attempt to open settings failed');
                });
              },
            },
          ],
        );
      }
    } catch (error) {
      console.error('Error opening settings:', error);
      Alert.alert(
        'Settings',
        'Unable to open settings automatically. Please go to Settings > Privacy & Security > Photos to enable permission for this app.',
        [{ text: 'OK' }],
      );
    }
  };

  // Permission checking function
  const checkAndRequestPermissions = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'ios') {
        //   const photoPermission = PERMISSIONS.IOS.PHOTO_LIBRARY;
        // const status = await check(photoPermission);

        // if (status === RESULTS.GRANTED) {
        //   return true;
        // } else if (status === RESULTS.DENIED) {
        //   const requestResult = await request(photoPermission);
        //   return requestResult === RESULTS.GRANTED;
        // } else if (status === RESULTS.BLOCKED || status === RESULTS.UNAVAILABLE) {
        //   Alert.alert(
        //     'Permission Required',
        //     'Photo library access is required to pick images from gallery. You can still select PDFs from Files app.',
        //     [
        //       { text: 'Cancel', style: 'cancel' },
        //       { text: 'Open Settings', onPress: () => Linking.openSettings() },
        //     ]
        //   );
        //   return false;
        // }

        return true;
      }

      // For Android, check permissions based on API level
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        // Android 13+ (API 33+) - Use granular media permissions
        const mediaPermissions = [
          PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
          PERMISSIONS.ANDROID.READ_MEDIA_VIDEO,
          PERMISSIONS.ANDROID.READ_MEDIA_AUDIO,
        ];

        for (const permission of mediaPermissions) {
          const permissionStatus = await check(permission);

          switch (permissionStatus) {
            case RESULTS.GRANTED:
              continue; // Permission already granted
            case RESULTS.DENIED:
              const requestResult = await request(permission);
              if (requestResult !== RESULTS.GRANTED) {
                Alert.alert(
                  'Permission Required',
                  'File access permission is required to select documents. Please grant the permission when prompted.',
                  [{ text: 'OK' }],
                );
                return false;
              }
              break;
            case RESULTS.BLOCKED:
            case RESULTS.UNAVAILABLE:
              Alert.alert(
                'Permission Required',
                'File access permission is required to select documents. Please enable it in your device settings.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Open Settings',
                    onPress: () => {
                      // You can use Linking.openSettings() here if needed
                      console.log('User should open settings');
                    },
                  },
                ],
              );
              return false;
            default:
              return false;
          }
        }
      } else if (Platform.OS === 'android') {
        // Older Android versions - Use storage permission
        const permission = PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
        const permissionStatus = await check(permission);

        switch (permissionStatus) {
          case RESULTS.GRANTED:
            break; // Permission already granted
          case RESULTS.DENIED:
            const requestResult = await request(permission);
            if (requestResult !== RESULTS.GRANTED) {
              Alert.alert(
                'Permission Required',
                'File access permission is required to select documents. Please grant the permission when prompted.',
                [{ text: 'OK' }],
              );
              return false;
            }
            break;
          case RESULTS.BLOCKED:
          case RESULTS.UNAVAILABLE:
            Alert.alert(
              'Permission Required',
              'File access permission is required to select documents. Please enable it in your device settings.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Open Settings',
                  onPress: () => {
                    // You can use Linking.openSettings() here if needed
                    console.log('User should open settings');
                  },
                },
              ],
            );
            return false;
          default:
            return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Permission check error:', error);
      Alert.alert('Error', 'Failed to check permissions. Please try again.');
      return false;
    }
  };

  // @https://react-native-documents.github.io/docs/install  go through the link and use the @react-native-documents/picker package and implement the logic
  const handleInvoiceNumberChange = (text: string) => {
    console.log('🔍 Invoice number changing:', {
      text,
      currentValue: invoiceNumber,
    });
    setInvoiceNumber(text);
    validateInvoiceNumber(text);
  };

  const handleFilePicker = async () => {
    try {
      // Show loading state while checking permissions
      setCheckingPermissions(true);

      // Always check and request permissions first, especially for iOS
      const hasPermission = await checkAndRequestPermissions();

      if (!hasPermission) {
        console.log('Permission denied or not granted');
        setCheckingPermissions(false);
        setPermissionDenied(true);

        // Show a helpful message to the user
        Alert.alert(
          'Permission Required',
          'File access permission is required to select documents. You can try again or enable the permission in your device settings.',
          [{ text: 'OK', style: 'default' }],
        );
        return; // Don't proceed if permission is not granted
      }

      // Reset permission denied state if permission is granted
      setPermissionDenied(false);

      console.log('Permission granted, proceeding with file picker');
      setCheckingPermissions(false);

      // Try different configurations for iOS
      let pickerConfig;

      if (Platform.OS === 'ios') {
        // iOS-specific configuration with multiple fallback options
        pickerConfig = {
          type: ['public.item'], // Use UTI type for iOS
          allowMultiSelection: false,
          mode: 'open' as const,
          presentationStyle: 'pageSheet' as const,
          // Additional iOS-specific options
          allowsMultipleSelection: false,
          shouldShowFileExtensions: true,
        };
      } else {
        // Android configuration
        pickerConfig = {
          type: ['*/*'],
          allowMultiSelection: false,
          mode: 'open' as const,
        };
      }

      console.log('Using picker config:', pickerConfig);
      let results;

      try {
        results = await pick(pickerConfig);
      } catch (firstError) {
        console.log(
          'First picker attempt failed, trying fallback:',
          firstError,
        );

        // Fallback configuration for iOS
        if (Platform.OS === 'ios') {
          // Try different UTI types that might work better
          const fallbackConfigs = [
            {
              type: ['public.pdf'],
              allowMultiSelection: false,
              mode: 'open' as const,
            },
            {
              type: ['public.data'],
              allowMultiSelection: false,
              mode: 'open' as const,
            },
            {
              type: ['public.item'],
              allowMultiSelection: false,
              mode: 'open' as const,
            },
          ];

          for (const fallbackConfig of fallbackConfigs) {
            try {
              console.log('Trying fallback config:', fallbackConfig);
              results = await pick(fallbackConfig);
              break; // If successful, break out of the loop
            } catch (fallbackError) {
              console.log('Fallback config failed:', fallbackError);
              continue; // Try next config
            }
          }

          // If all fallback configs failed, throw the original error
          if (!results || results.length === 0) {
            throw firstError;
          }
        } else {
          throw firstError;
        }
      }

      if (results && results.length > 0) {
        const file = results[0];
        console.log('Selected file:', file);

        try {
          let fileUri = file.uri;
          let base64Data: string;

          // Try to read the file directly first
          try {
            base64Data = await RNFetchBlob.fs.readFile(file.uri, 'base64');
            fileUri = file.uri;
            console.log('Successfully read file directly from:', file.uri);
          } catch (directReadError) {
            console.log(
              'Direct read failed, creating local copy:',
              directReadError,
            );

            // If direct read fails, create local copy
            const [localCopy] = await keepLocalCopy({
              files: [
                {
                  uri: file.uri,
                  fileName: file.name || 'Document.pdf',
                },
              ],
              destination: 'documentDirectory',
            });

            if (localCopy.status === 'success') {
              base64Data = await RNFetchBlob.fs.readFile(
                localCopy.localUri,
                'base64',
              );
              fileUri = localCopy.localUri;
              console.log(
                'Successfully created local copy at:',
                localCopy.localUri,
              );
            } else {
              throw new Error(
                localCopy.copyError || 'Failed to create local copy',
              );
            }
          }

          console.log('File processed successfully:', {
            name: file.name,
            size: file.size,
            uri: fileUri,
            base64Length: base64Data.length,
          });

          setSelectedTDSFile({
            name: file.name || 'Document.pdf',
            uri: fileUri,
            type: file.type || 'application/pdf',
            size: file.size || 0,
            base64Data: base64Data,
          });

          Alert.alert(
            'Success',
            `File selected: ${file.name || 'Document.pdf'}`,
          );
        } catch (fileError: any) {
          console.error('Error processing file:', fileError);
          Alert.alert(
            'Error',
            `Failed to process file: ${fileError.message || 'Unknown error'}`,
          );
        }
      } else {
        console.log('User dismissed picker');
      }
    } catch (error: any) {
      console.error('File picker error:', error);
      setCheckingPermissions(false);

      // Handle specific error cases
      if (
        error.code === 'DOCUMENT_PICKER_CANCELED' ||
        error.message?.includes('user canceled') ||
        error.message?.includes('cancelled') ||
        error.message?.includes('NSCocoaErrorDomain')
      ) {
        console.log('User canceled file picker');
        return;
      }

      // Handle iOS-specific errors
      if (Platform.OS === 'ios' && error.message?.includes('3072')) {
        console.log('iOS document picker canceled by user');
        return;
      }

      Alert.alert(
        'Error',
        `Failed to pick file: ${error.message || 'Unknown error'}`,
      );
    }
  };

  const handleTDSUpload = async () => {
    // Dismiss keyboard and blur TextInput before starting upload
    if (invoiceNumberRef.current) {
      invoiceNumberRef.current.blur();
    }

    if (!selectedTDSFile) {
      Alert.alert('Error', 'Please select a file first.');
      return;
    }
    if (!invoiceNumber.trim()) {
      Alert.alert('Error', 'Please enter an invoice number.');
      return;
    }
    const invoiceNumberDigits = invoiceNumber.replace(/\D/g, '');
    if (invoiceNumberDigits.length < 8) {
      Alert.alert('Error', 'Invoice number must be at least 8 digits long.');
      return;
    }

    // Get project name from documentsData
    const projectName = documentsData?.item?.project_name;
    if (!projectName) {
      Alert.alert('Error', 'Project information not found. Please try again.');
      return;
    }

    setUploadingTDS(true);

    // Create abort controller for TDS upload
    const uploadAbortController = new AbortController();
    abortControllerRef.current = uploadAbortController;

    try {
      // Use the base64 data from the selected file
      let fileData: string;

      if (selectedTDSFile.base64Data) {
        // Use the base64 data from DocumentPicker
        fileData = selectedTDSFile.base64Data;
      } else {
        // Fallback: read file as base64
        fileData = await RNFetchBlob.fs.readFile(selectedTDSFile.uri, 'base64');
      }

      // Get user email from Redux state
      const userEmail =
        userInfo?.customerData?.matchedUser?.Email || userInfo?.email || '';

      if (!userEmail) {
        Alert.alert('Error', 'User email not found. Please login again.');
        setUploadingTDS(false);
        return;
      }

      console.log(
        '📌 DocumentDetailList: Uploading TDS document (thunk has built-in retry):',
        {
          userEmail,
          projectName: projectName,
          invoiceNumber: invoiceNumber.trim(),
          fileName: selectedTDSFile.name,
          fileSize: selectedTDSFile.size,
          base64Length: fileData.length,
        },
      );

      // Use thunk directly - it has built-in retry mechanism
      const result = await dispatch(
        uploadTDSDocument({
          userEmail,
          projectName: projectName,
          invoiceNumber: invoiceNumber.trim(),
          fileBody: fileData,
        }),
      ).unwrap();

      // Check if request was aborted
      if (uploadAbortController.signal.aborted) {
        console.log('📌 TDS upload was aborted, ignoring result');
        return;
      }

      console.log('📌 DocumentDetailList: TDS upload result:', result);

      Alert.alert(
        'Success',
        `TDS document uploaded successfully for Invoice ${invoiceNumber.trim()}!`,
      );

      // Clear form and close modal
      setSelectedTDSFile(null);
      setInvoiceNumber('');
      setInvoiceNumberError('');
      setTdsModalVisible(false);
    } catch (error: any) {
      // Check if request was aborted
      if (uploadAbortController.signal.aborted) {
        console.log('📌 TDS upload was aborted, ignoring error');
        return;
      }

      console.error('📌 DocumentDetailList: TDS upload error:', error);
      Alert.alert(
        'Error',
        `Failed to upload TDS document: ${error.message || 'Unknown error'}`,
      );
    } finally {
      setUploadingTDS(false);

      // Clear abort controller reference
      if (abortControllerRef.current === uploadAbortController) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleDeleteFile = () => {
    setSelectedTDSFile(null);
  };

  const handleOpenTDSModal = () => {
    setTdsModalVisible(true);
  };

  const handleCloseTDSModal = () => {
    setTdsModalVisible(false);
    // Reset form when closing modal
    setSelectedTDSFile(null);
    setInvoiceNumber('');
    setInvoiceNumberError('');
    setPermissionDenied(false);
    setCheckingPermissions(false);
  };

  // 🔑 Shimmer Renderer
  const renderShimmer = () => (
    <View>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={styles.shimmer}
          shimmerColors={[
            GlobalStyles.colors.ShimmerColor,
            GlobalStyles.colors.Half_White,
            GlobalStyles.colors.ShimmerColor,
          ]}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={{ width: wp('100') }}>
        <BackButton onPress={() => navigation.goBack()} />

        <BaseTextBold style={styles.headerTitle}>
          {documentsData?.item?.project_name}
        </BaseTextBold>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => {
                setActiveTab(tab);
                setOpenIndex(null);
              }}
              style={styles.tabItem}>
              <BaseTextBold
                style={StyleSheet.flatten([
                  styles.tabBaseText,
                  activeTab === tab && styles.activeTabBaseText,
                ])}>
                {tab}
              </BaseTextBold>
              {activeTab === tab && <View style={styles.underline} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Documents List */}
        <View style={styles.list}>
          {activeTab === 'TDS' ? (
            <View style={styles.tdsButtonContainer}>
              <TouchableOpacity
                style={[
                  styles.uploadTDSButton,
                  {
                    backgroundColor:
                      colors.currentTheme === 'dark'
                        ? GlobalStyles.colors.Blue
                        : GlobalStyles.colors.Dark_Blue,
                    width: wp('90'),
                  },
                ]}
                onPress={handleOpenTDSModal}>
                <BaseTextBold style={styles.uploadTDSButtonText}>
                  Upload TDS
                </BaseTextBold>
              </TouchableOpacity>
            </View>
          ) : !jsiInitializationComplete ||
            (loadingDocs && documents.length === 0) ? (
            // Show shimmer loader until JSI is initialized or while loading documents
            renderShimmer()
          ) : Array.isArray(documents) && documents.length > 0 ? (
            documents.map((item, index) => (
              <View key={item.id ?? index} style={styles.row}>
                <BaseText style={styles.itemBaseText} numberOfLines={2}>
                  {item.FileName}
                </BaseText>
                <TouchableOpacity
                  onPress={() => handleToggle(index, item)}
                  style={[
                    styles.iconButton,
                    loadingDocId === item.DocumentType &&
                    styles.iconButtonLoading,
                  ]}
                  disabled={loadingDocId === item.DocumentType}>
                  {loadingDocId === item.DocumentType ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.Primary_Blue}
                    />
                  ) : colors.currentTheme === 'light' ? (
                    <Imagepath.EYE_P width={28} height={28} />
                  ) : (
                    <Imagepath.Eye_D width={28} height={28} />
                  )}
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <BaseText style={{ color: '#000', padding: '32%' }}>
              No documents available
            </BaseText>
          )}
        </View>
      </ScrollView>

      {/* TDS Upload Modal */}
      <Modal
        visible={tdsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseTDSModal}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <BaseTextBold style={styles.modalTitle}>Upload TDS</BaseTextBold>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCloseTDSModal}>
                <BaseText style={styles.closeButtonText}>✕</BaseText>
              </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.keyboardAvoidingView}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
              <ScrollView
                contentContainerStyle={styles.modalScrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">
                {/* Invoice Number Input */}
                <View style={styles.inputContainer}>
                  <BaseText style={styles.inputLabel}>Invoice No.</BaseText>
                  <TextInput
                    ref={invoiceNumberRef}
                    style={[
                      styles.textInput,
                      invoiceNumberError ? styles.textInputError : null,
                    ]}
                    placeholder="Enter invoice number"
                    value={invoiceNumber}
                    onChangeText={handleInvoiceNumberChange}
                    editable={!uploadingTDS}
                    placeholderTextColor={colors.text2}
                    keyboardType="default"
                    maxLength={20}
                    returnKeyType="done"
                    blurOnSubmit={true}
                    onBlur={() => {
                      if (Platform.OS === 'ios') {
                        setTimeout(() => {
                          if (invoiceNumberRef.current) {
                            invoiceNumberRef.current.blur();
                          }
                        }, 100);
                      }
                    }}
                  />
                  {invoiceNumberError ? (
                    <BaseText style={styles.inputErrorText}>
                      {invoiceNumberError}
                    </BaseText>
                  ) : null}
                </View>

                {/* File Upload Area */}
                <View style={styles.fileUploadContainer}>
                  <BaseTextBold style={styles.uploadFilesTitle}>
                    Upload Files
                  </BaseTextBold>
                  <BaseText style={styles.uploadFilesDescription}>
                    JPEG, PNG, and PDF formats up to 50MB
                  </BaseText>

                  {selectedTDSFile ? (
                    // Show selected file card
                    <View style={styles.fileCard}>
                      <View style={styles.fileCardLeft}>
                        <Image
                          source={require('../../assets/File_ICON.png')}
                          style={styles.selectedFileIcon}
                        />
                        <View style={styles.fileInfo}>
                          <BaseText style={styles.fileName} numberOfLines={2}>
                            {selectedTDSFile.name}
                          </BaseText>
                          <BaseText style={styles.fileSize}>
                            {selectedTDSFile.size
                              ? `${(selectedTDSFile.size / 1024 / 1024).toFixed(
                                1,
                              )}MB`
                              : '0.0MB'}
                          </BaseText>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={styles.deleteFileButton}
                        onPress={handleDeleteFile}>
                        <Image
                          style={styles.deleteFileButtonIcon}
                          source={require('../../assets/Bin_Icon.png')}
                        />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    // Show file picker button
                    <TouchableOpacity
                      style={[
                        styles.filePickerButton,
                        permissionDenied && styles.filePickerButtonError,
                        { justifyContent: 'center' },
                      ]}
                      onPress={() => {
                        if (invoiceNumberRef.current) {
                          invoiceNumberRef.current.blur();
                        }
                        setTimeout(
                          () => {
                            handleFilePicker();
                          },
                          Platform.OS === 'ios' ? 100 : 0,
                        );
                      }}
                      disabled={uploadingTDS || checkingPermissions}>
                      <View style={styles.filePickerContent}>
                        {/* <Imagepath.ATTACHMENT_SVG width={40} height={40} /> */}
                        <Image
                          source={require('../../assets/File_ICON.png')}
                          style={styles.filePickerImage}
                        />
                        <BaseTextBold style={styles.filePickerTitle}>
                          Upload Files
                        </BaseTextBold>
                        <BaseText style={styles.filePickerSubtitle}>
                          {checkingPermissions
                            ? Platform.OS === 'ios'
                              ? 'Requesting Permission...'
                              : 'Checking Permissions...'
                            : permissionDenied
                              ? 'Permission Required - Tap to Retry'
                              : 'Select File'}
                        </BaseText>
                        {checkingPermissions && (
                          <ActivityIndicator
                            size="small"
                            color={colors.Primary_Blue}
                            style={styles.filePickerLoader}
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Upload Button */}
                <TouchableOpacity
                  style={[
                    styles.uploadButton,
                    {
                      backgroundColor:
                        colors.currentTheme === 'dark'
                          ? GlobalStyles.colors.White
                          : GlobalStyles.colors.Dark_Blue,
                    },
                    (() => {
                      const hasFile = !!selectedTDSFile;
                      const validInvoice = isInvoiceNumberValid(invoiceNumber);
                      const isUploading = uploadingTDS || tdsUploadLoading;
                      return (
                        (!hasFile || !validInvoice || isUploading) && [
                          styles.uploadButtonDisabled,
                          {
                            backgroundColor: selectedTDSFile?.name
                              ? GlobalStyles.colors.Dark_Blue
                              : GlobalStyles.colors.Cement_Gray,
                            opacity: selectedTDSFile?.name ? 1 : 0.6,
                          },
                        ]
                      );
                    })(),
                  ]}
                  onPress={() => {
                    setTimeout(
                      () => {
                        handleTDSUpload();
                      },
                      Platform.OS === 'ios' ? 150 : 0,
                    );
                  }}
                  disabled={(() => {
                    const hasFile = !!selectedTDSFile;
                    const validInvoice = isInvoiceNumberValid(invoiceNumber);
                    const isUploading = uploadingTDS || tdsUploadLoading;
                    const isDisabled = !hasFile || !validInvoice || isUploading;

                    console.log('🔍 Upload button state:', {
                      hasFile,
                      validInvoice,
                      isUploading,
                      isDisabled,
                      invoiceNumber,
                      selectedTDSFile: selectedTDSFile?.name,
                    });

                    return isDisabled;
                  })()}>
                  {uploadingTDS || tdsUploadLoading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <TouchableOpacity onPress={() => setModalVisible(true)}>
                      <BaseTextBold style={styles.uploadButtonText}>
                        Upload
                      </BaseTextBold>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </View>
      </Modal>

      {/* PDF Viewer */}
      {modalVisible && (
        <>
          {jsiInitializationComplete &&
            isJSIAvailable &&
            jsiPerformanceMode === 'jsi' ? (
            <EnhancedPdfModal
              visible={modalVisible}
              onClose={() => setModalVisible(false)}
              documentUrl={selectedDocumentUrl || ''}
              documentName={selectedDocumentUrl ? 'Document' : 'Document'}
              enableJSICaching={true}
              enableJSIPreloading={true}
              jsiPerformanceMode={jsiPerformanceMode}
              onJSIStatsUpdate={setJsiStats}
              onPerformanceMetricsUpdate={setPerformanceMetrics}
            />
          ) : (
            // Fallback to regular PDF viewer if JSI is not available or not initialized
            <DocumentViewerPdf
              modalVisible={modalVisible}
              selectedDocumentUrl={selectedDocumentUrl}
              onClose={() => setModalVisible(false)}
            />
          )}

          <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={{ fontSize: 16, marginBottom: 10 }}>Upload Success!</Text>

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Text style={{ color: "#fff" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
        </>
      )}
    </SafeAreaView>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Black
          : GlobalStyles.colors.Light_Grey,
    },
    scrollContent: {
      paddingTop: 10,
      paddingBottom: 24,
    },
    headerTitle: {
      fontSize: RFValue(20),
      paddingHorizontal: 16,
      marginVertical: 12,
      marginTop: wp('12'),
      marginBottom: 5,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    tabRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      borderBottomWidth: 1,
      borderBottomColor: GlobalStyles.colors.Primary_Grey,
      width: '92%',
      alignSelf: 'center',
      marginTop: '5%',
    },
    tabItem: {
      // marginRight: 50,
      flex: 1,
      justifyContent: 'space-between',
    },
    tabBaseText: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.Cement_Gray,
      textAlign: 'center',
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    activeTabBaseText: {
      color: colors.text5,
    },
    underline: {
      marginTop: 6,
      height: 3,
      backgroundColor: colors.text5,
      bottom: -2,
      width: '100%',
    },
    list: {
      paddingTop: 8,
      width: wp('90'),
      alignSelf: 'center',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 18,
      backgroundColor: GlobalStyles.colors.Light_Gray,
    },
    itemBaseText: {
      fontSize: RFValue(15),
      color: colors.text1,
      flex: 1,
      marginRight: 12,
    },
    iconButton: {
      paddingLeft: 8,
      paddingRight: 4,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconButtonLoading: {
      opacity: 0.6,
    },
    modalBackground: {
      flex: 1,
      backgroundColor: GlobalStyles.colors.Black6,
      justifyContent: 'center',
      padding: RFValue(16),
    },
    modalInner: {
      backgroundColor: GlobalStyles.colors.White,
      borderRadius: RFValue(10),
      overflow: 'hidden',
      flex: 0.85,
    },
    webviewWrapper: {
      flex: 1,
      paddingBottom: RFValue(10),
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    shimmer: {
      marginHorizontal: 20,
      marginBottom: 16,
      height: 200,
      borderRadius: 8,
      width: '90%',
    },
    errorText: {
      color: 'red',
      fontSize: RFValue(14),
    },
    loaderOverlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    // TDS Upload Styles
    tdsContainer: {
      padding: 20,
      backgroundColor: GlobalStyles.colors.White,
      borderRadius: 12,
      marginHorizontal: 16,
      marginVertical: 10,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    tdsTitle: {
      fontSize: RFValue(18),
      color: colors.text1,
      marginBottom: 8,
      textAlign: 'center',
    },
    tdsDescription: {
      fontSize: RFValue(14),
      color: colors.text2,
      marginBottom: 20,
      textAlign: 'center',
      lineHeight: 20,
    },
    inputContainer: {
      marginBottom: 16,
    },
    inputLabel: {
      fontSize: RFValue(14),
      color: colors.text1,
      marginBottom: 8,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    textInput: {
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Primary_Grey,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: RFValue(14),
      color: colors.text1,
      backgroundColor: GlobalStyles.colors.White,
    },
    textInputError: {
      borderColor: '#dc3545',
      borderWidth: 2,
    },
    inputErrorText: {
      color: '#dc3545',
      fontSize: RFValue(12),
      marginTop: 4,
      marginLeft: 4,
    },
    filePickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: GlobalStyles.colors.Light_Gray,
      padding: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Primary_Grey,
      borderStyle: 'dashed',
      marginBottom: 16,
    },
    filePickerButtonError: {
      borderColor: '#FF6B6B',
      backgroundColor: '#FFF5F5',
    },
    filePickerText: {
      fontSize: RFValue(14),
      color: colors.text1,
      flex: 1,
      marginRight: 10,
    },
    uploadButton: {
      backgroundColor: GlobalStyles.colors.Light_blue,
      paddingVertical: 5,
      paddingHorizontal: 14,
      borderRadius: 40,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 20,
      marginBottom: 10,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    uploadButtonDisabled: {
      backgroundColor: GlobalStyles.colors.Cement_Gray,
      opacity: 0.6,
    },
    uploadButtonText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: '600',
      letterSpacing: 0.5,
    },
    clearButton: {
      backgroundColor: GlobalStyles.colors.Cement_Gray,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 6,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    clearButtonText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
    },
    keyboardAvoidingView: {
      flex: 1,
    },
    tdsScrollContent: {
      flexGrow: 1,
      paddingBottom: 20,
      paddingHorizontal: 20,
      paddingTop: 20,
      backgroundColor: GlobalStyles.colors.White,
    },
    // New TDS Modal Styles
    tdsButtonContainer: {
      paddingHorizontal: 20,
      paddingBottom: 20,
      paddingTop: 10,
      alignItems: 'center',
      justifyContent: 'center',
      // backgroundColor: GlobalStyles.colors.White,
    },
    uploadTDSButton: {
      backgroundColor: GlobalStyles.colors.Grey,
      paddingVertical: 6,
      paddingHorizontal: 32,
      borderRadius: 50,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    uploadTDSButtonText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(12),
      fontWeight: '600',
      letterSpacing: 0.5,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 60,
    },
    modalContainer: {
      backgroundColor: GlobalStyles.colors.White,
      borderRadius: 16,
      width: '100%',
      flex: 1,
      maxHeight: '85%',
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 8,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 20,
      borderBottomWidth: 1,
      borderBottomColor: '#E0E0E0',
      backgroundColor: GlobalStyles.colors.White,
    },
    modalTitle: {
      fontSize: RFValue(20),
      color: colors.text1,
      fontWeight: '700',
      textAlign: 'center',
      flex: 1,
    },
    closeButton: {
      width: 30,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      right: 20,
    },
    closeButtonText: {
      fontSize: RFValue(18),
      color: colors.text1,
      fontWeight: '600',
    },
    modalScrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingVertical: 20,
    },
    fileUploadContainer: {
      marginBottom: 20,
    },
    uploadFilesTitle: {
      fontSize: RFValue(16),
      color: colors.text1,
      marginBottom: 8,
      fontWeight: '600',
    },
    uploadFilesDescription: {
      fontSize: RFValue(14),
      color: colors.text2,
      marginBottom: 16,
    },
    fileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: GlobalStyles.colors.White,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#E0E0E0',
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
      marginTop: 12,
    },
    fileCardLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    selectedFileIcon: {
      width: 24,
      height: 24,
      // tintColor: colors.text1,
    },
    fileInfo: {
      marginLeft: 12,
      flex: 1,
    },
    fileName: {
      fontSize: RFValue(14),
      color: colors.text1,
      fontWeight: '600',
      marginBottom: 4,
      lineHeight: 18,
    },
    fileSize: {
      fontSize: RFValue(12),
      color: colors.text2,
      fontWeight: '400',
    },
    deleteFileButton: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: 'white',
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Primary_Grey,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 8,
    },
    deleteFileButtonText: {
      fontSize: RFValue(14),
    },
    filePickerContent: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 20,
      alignSelf: 'center',
    },
    filePickerTitle: {
      fontSize: RFValue(16),
      color: colors.text1,
      marginTop: 12,
      marginBottom: 8,
    },
    filePickerSubtitle: {
      fontSize: RFValue(14),
      color: colors.text2,
      textAlign: 'center',
    },
    filePickerLoader: {
      marginTop: 8,
    },
    filePickerImage: {
      width: 60,
      height: 60,
    },
    deleteFileButtonIcon: {
      width: 20,
      height: 20,
    },

    // tabBaseText: {
    //   fontSize: RFValue(13),
    //   color: GlobalStyles.colors.Cement_Gray,
    //   textAlign: 'center',
    //   fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    //   flexWrap: 'nowrap',
    // },
    // activeTabBaseText: {
    //   color: colors.text5,
    // },
    // underline: {
    //   marginTop: 6,
    //   height: 3,
    //   backgroundColor: colors.text5,
    //   bottom: -2,
    //   width: '100%',
    // },
    // list: {
    //   paddingTop: 8,
    //   width: wp('90'),
    //   alignSelf: 'center',
    // },
    // row: {
    //   flexDirection: 'row',
    //   alignItems: 'center',
    //   justifyContent: 'space-between',
    //   paddingVertical: 18,
    //   backgroundColor: GlobalStyles.colors.Light_Gray,
    // },
    // itemBaseText: {
    //   fontSize: RFValue(15),
    //   color: colors.text1,
    //   flex: 1,
    //   marginRight: 12,
    // },
    // iconButton: {
    //   paddingLeft: 8,
    //   paddingRight: 4,
    //   justifyContent: 'center',
    //   alignItems: 'center',
    // },
    // modalBackground: {
    //   flex: 1,
    //   backgroundColor: GlobalStyles.colors.Black6,
    //   justifyContent: 'center',
    //   padding: RFValue(16),
    // },
    // modalInner: {
    //   backgroundColor: GlobalStyles.colors.White,
    //   borderRadius: RFValue(10),
    //   overflow: 'hidden',
    //   flex: 0.85,
    // },
    // closeButton: {
    //   alignSelf: 'flex-end',
    //   padding: RFValue(10),
    // },
    // webviewWrapper: {
    //   flex: 1,
    //   paddingBottom: RFValue(10),
    // },
    // errorContainer: {
    //   flex: 1,
    //   justifyContent: 'center',
    //   alignItems: 'center',
    // },
    // shimmer: {
    //   marginHorizontal: 20,
    //   marginBottom: 16,
    //   height: 200,
    //   borderRadius: 8,
    //   width: '90%',
    // },
    // errorText: {
    //   color: 'red',
    //   fontSize: RFValue(14),
    // },
    // loaderOverlay: {
    //   flex: 1,
    //   justifyContent: 'center',
    //   alignItems: 'center',
    // },
    // TDS Upload Styles
    // tdsContainer: {
    //   padding: 20,
    //   backgroundColor:
    //     colors.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
    //   borderRadius: 12,
    //   marginHorizontal: 16,
    //   marginVertical: 10,
    //   shadowColor: '#000',
    //   shadowOffset: {
    //     width: 0,
    //     height: 2,
    //   },
    //   shadowOpacity: 0.1,
    //   shadowRadius: 3.84,
    //   elevation: 5,
    // },
    // tdsTitle: {
    //   fontSize: RFValue(18),
    //   color: colors.currentTheme === 'dark' ? '#fff' : colors.text1,
    //   marginBottom: 8,
    //   textAlign: 'center',
    // },
    // tdsDescription: {
    //   fontSize: RFValue(14),
    //   color: colors.text2,
    //   marginBottom: 20,
    //   textAlign: 'center',
    //   lineHeight: 20,
    // },
    // inputContainer: {
    //   marginBottom: 16,
    // },
    // inputLabel: {
    //   fontSize: RFValue(14),
    //   color: colors.text1,
    //   marginBottom: 8,
    //   fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    // },
    // textInput: {
    //   borderWidth: 1,
    //   borderColor: GlobalStyles.colors.Primary_Grey,
    //   borderRadius: 8,
    //   paddingHorizontal: 12,
    //   paddingVertical: 12,
    //   fontSize: RFValue(14),
    //   color: colors.text1,
    //   backgroundColor:
    //     colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
    // },
    // textInputError: {
    //   borderColor: '#dc3545',
    //   borderWidth: 2,
    // },
    // inputErrorText: {
    //   color: '#dc3545',
    //   fontSize: RFValue(12),
    //   marginTop: 4,
    //   marginLeft: 4,
    // },
    // filePickerButton: {
    //   flexDirection: 'row',
    //   alignItems: 'center',
    //   justifyContent: 'space-between',
    //   backgroundColor: GlobalStyles.colors.Light_Gray,
    //   padding: 16,
    //   borderRadius: 8,
    //   borderWidth: 1,
    //   borderColor: GlobalStyles.colors.Primary_Grey,
    //   borderStyle: 'dashed',
    //   marginBottom: 16,
    // },
    // filePickerButtonError: {
    //   borderColor: '#FF6B6B',
    //   backgroundColor: '#FFF5F5',
    // },
    // filePickerText: {
    //   fontSize: RFValue(14),
    //   color: colors.text1,
    //   flex: 1,
    //   marginRight: 10,
    // },
    // uploadButton: {
    //   backgroundColor: GlobalStyles.colors.Light_blue,
    //   paddingVertical: 16,
    //   paddingHorizontal: 16,
    //   borderRadius: 12,
    //   alignItems: 'center',
    //   justifyContent: 'center',
    //   marginTop: 20,
    //   marginBottom: 10,
    //   shadowColor: '#000',
    //   shadowOffset: {
    //     width: 0,
    //     height: 2,
    //   },
    //   shadowOpacity: 0.1,
    //   shadowRadius: 4,
    //   elevation: 3,
    // },
    // uploadButtonDisabled: {
    //   backgroundColor: GlobalStyles.colors.Cement_Gray,
    //   opacity: 0.6,
    // },
    // uploadButtonText: {
    //   color: GlobalStyles.colors.White,
    //   fontSize: RFValue(16),
    //   fontWeight: '600',
    //   letterSpacing: 0.5,
    // },
    // clearButton: {
    //   backgroundColor: GlobalStyles.colors.Cement_Gray,
    //   paddingVertical: 8,
    //   paddingHorizontal: 16,
    //   borderRadius: 6,
    //   alignItems: 'center',
    //   justifyContent: 'center',
    //   marginBottom: 12,
    // },
    // clearButtonText: {
    //   color: GlobalStyles.colors.White,
    //   fontSize: RFValue(14),
    // },
    // keyboardAvoidingView: {
    //   flex: 1,
    // },
    // tdsScrollContent: {
    //   flexGrow: 1,
    //   paddingBottom: 30,
    //   paddingHorizontal: 20,
    // },
  });

export default DocumentDetailList;
