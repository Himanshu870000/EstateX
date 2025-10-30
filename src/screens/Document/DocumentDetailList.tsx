/* eslint-disable react-native/no-inline-styles */
import React, {useContext, useEffect, useState, useRef} from 'react';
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
  PermissionsAndroid,
} from 'react-native';
import Imagepath from '../../Utils/imagepath';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {WebView} from 'react-native-webview';
import {wp} from '../../Utils/Responsive';
import DocumentViewerWeb from '../../ReusableComponents/DocumentViewerWeb';
import {ThemeContext} from '../../theme/ThemeProvider';
import {useSelector} from 'react-redux';
import notifee, {AndroidImportance} from '@notifee/react-native';
import {useAppDispatch} from '../../screens/SplashScreen';
import {
  getSapDocument,
  getSapDocumentList,
  uploadTDSDocument,
} from '../../redux/Slices/authSlice/thunk';
import DropDown from '../../ReusableComponents/DropDown';
import RNFetchBlob from 'react-native-blob-util';
import FileViewer from 'react-native-file-viewer';
import DocumentViewerPdf from '../../ReusableComponents/DocumentViewerPdf';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {pick, keepLocalCopy} from '@react-native-documents/picker';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';
// 🚀 Enhanced PDF JSI Integration with Release Build Safety
// Test module resolution with detailed logging and fallback handling
let PDFJSI: any = null;
let usePDFJSI: any = null;
let isReleaseBuild = false;

// console.log('🧪 Testing JSI Module Resolution...');

// Detect release build environment
try {
  // Check if we're in a release build by looking for development indicators
  isReleaseBuild = !__DEV__ && !(global as any).__DEV__;
  // console.log(`🏗️ Build Environment: ${isReleaseBuild ? 'RELEASE' : 'DEBUG'}`);
} catch (error) {
  isReleaseBuild = true; // Assume release if we can't determine
  // console.log('🏗️ Build Environment: UNKNOWN (assuming RELEASE)');
}

try {
  // Import JSI functionality with dynamic imports for release mode compatibility
  const PDFJSIModule = require('react-native-pdf-jsi/src/PDFJSI');
  const usePDFJSIModule = require('react-native-pdf-jsi/src/hooks/usePDFJSI');

  // console.log('📦 PDF Module loaded successfully');
  // console.log('📋 PDFJSI Module:', typeof PDFJSIModule.default);

  // Test different ways to access JSI modules
  PDFJSI = PDFJSIModule.default;
  usePDFJSI = usePDFJSIModule.default;

  // console.log(
  //   `🔍 PDFJSI found: ${PDFJSI ? '✅' : '❌'} (type: ${typeof PDFJSI})`,
  //   );
  // console.log(
  //   `🔍 usePDFJSI found: ${usePDFJSI ? '✅' : '❌'
  //   } (type: ${typeof usePDFJSI})`,
  //   );

  if (PDFJSI) {
    // console.log(
    //   '🚀 PDFJSI methods available:',
    //   Object.getOwnPropertyNames(PDFJSI),
    //   );
  }

  if (!PDFJSI || !usePDFJSI) {
    // console.log(
    //   '📱 JSI: PDFJSI not available in static exports, using fallback',
    //   );
  } else {
    // console.log('🎉 JSI: PDFJSI modules loaded successfully!');
  }
} catch (error) {
  // console.log(
  //   '📱 JSI: PDFJSI not available, using fallback - Error:',
  //   (error as Error).message,
  //   );
}

// 🚀 Release Build Safety: Create fallback JSI functions
if (isReleaseBuild && (!PDFJSI || !usePDFJSI)) {
  // console.log(
  //   '🛡️ RELEASE BUILD: Creating JSI fallback functions for stability',
  //   );

  // Create a safe fallback PDFJSI object
  PDFJSI = {
    checkJSIAvailability: async () => {
      // console.log('🛡️ JSI Fallback: checkJSIAvailability called');
      return false;
    },
    getJSIStats: async () => {
      // console.log('🛡️ JSI Fallback: getJSIStats called');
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
      // console.log('🛡️ JSI Fallback: renderPageDirect called');
      return {success: false, error: 'JSI not available in release build'};
    },
    getPageMetrics: async () => {
      // console.log('🛡️ JSI Fallback: getPageMetrics called');
      return {success: false, error: 'JSI not available in release build'};
    },
    preloadPagesDirect: async () => {
      // console.log('🛡️ JSI Fallback: preloadPagesDirect called');
      return false;
    },
    getCacheMetrics: async () => {
      // console.log('🛡️ JSI Fallback: getCacheMetrics called');
      return {success: false, error: 'JSI not available in release build'};
    },
    clearCacheDirect: async () => {
      // console.log('🛡️ JSI Fallback: clearCacheDirect called');
      return false;
    },
    optimizeMemory: async () => {
      // console.log('🛡️ JSI Fallback: optimizeMemory called');
      return false;
    },
    searchTextDirect: async () => {
      // console.log('🛡️ JSI Fallback: searchTextDirect called');
      return [];
    },
    getPerformanceMetrics: async () => {
      // console.log('🛡️ JSI Fallback: getPerformanceMetrics called');
      return {success: false, error: 'JSI not available in release build'};
    },
    setRenderQuality: async () => {
      // console.log('🛡️ JSI Fallback: setRenderQuality called');
      return false;
    },
  };

  // Create a safe fallback usePDFJSI hook
  usePDFJSI = (options: any) => {
    // console.log(
    //   '🛡️ JSI Fallback: usePDFJSI hook called with options:',
    //   options,
    //   );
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
      updatePerformanceMetrics: () => {},
      getPerformanceHistory: () => [],
      clearPerformanceHistory: () => {},
      createPDFInstance: () => Promise.resolve('fallback'),
      removePDFInstance: () => {},
      getPDFInstances: () => [],
    };
  };

  // console.log(
  //   '🛡️ JSI Fallback: Created safe fallback functions for release build',
  //   );
}

import EnhancedPdfModal from '../../ReusableComponents/EnhancedPdfModal';
import usePDFCache from '../../hooks/usePDFCache';
import FastImage from 'react-native-fast-image';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';

const TABS = ['My Documents', 'Project Documents', 'TDS'];

const DocumentDetailList = ({route}: any) => {
  const [activeTab, setActiveTab] = useState('My Documents');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibleWebview, setModalVisibleWebView] = useState(false);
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
  const [fileError, setFileError] = useState('');
  const [uploadingTDS, setUploadingTDS] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [tdsModalVisible, setTdsModalVisible] = useState(false);

  // Download states for Project Documents
  const [downloadLoading, setDownloadLoading] = useState<{
    [key: string]: boolean;
  }>({});
  const [hasStoragePermission, setHasStoragePermission] =
    useState<boolean>(false);
  const [permissionCheckedStorage, setPermissionCheckedStorage] =
    useState<boolean>(false);
  const [downloadSuccessModalVisible, setDownloadSuccessModalVisible] =
    useState(false);
  const [downloadModalData, setDownloadModalData] = useState<{
    fileName: string;
    location: string;
  } | null>(null);

  // TextInput ref for proper focus management
  const invoiceNumberRef = useRef<TextInput>(null);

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
          Promise.resolve({success: false, error: 'JSI not available'}),
        getPageMetrics: () =>
          Promise.resolve({success: false, error: 'JSI not available'}),
        preloadPages: () => Promise.resolve(false),
        searchText: () => Promise.resolve([]),
        getCacheMetrics: () =>
          Promise.resolve({success: false, error: 'JSI not available'}),
        clearCache: () => Promise.resolve(false),
        optimizeMemory: () => Promise.resolve(false),
        setRenderQuality: () => Promise.resolve(false),
        updatePerformanceMetrics: () => {},
        getPerformanceHistory: () => [],
        clearPerformanceHistory: () => {},
        createPDFInstance: () => Promise.resolve('fallback'),
        removePDFInstance: () => {},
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

  const {colors} = useContext(ThemeContext);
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
    SapDocumentList?.bookingDocumentListSet?.BookingDocumentListSet
      ?.BookingDocumentList,
  )
    ? SapDocumentList.bookingDocumentListSet.BookingDocumentListSet
        .BookingDocumentList
    : SapDocumentList?.bookingDocumentListSet?.BookingDocumentListSet
        ?.BookingDocumentList
    ? [
        SapDocumentList.bookingDocumentListSet.BookingDocumentListSet
          .BookingDocumentList,
      ]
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
    // console.log(
    //   '📌 DocumentDetailList: SapDocumentList state changed:',
    //   SapDocumentList,
    //   );
    // console.log('📌 DocumentDetailList: sapDocs normalized:', sapDocs);
    // console.log('📌 DocumentDetailList: fallbackDocuments:', fallbackDocuments);
    // console.log('📌 DocumentDetailList: final documents:', documents);
    // console.log('📌 DocumentDetailList: loadingDocs state:', loadingDocs);
  }, [SapDocumentList, sapDocs, fallbackDocuments, documents, loadingDocs]);

  // Debug logging for PDF modal
  useEffect(() => {
    // console.log('📌 DocumentDetailList: PDF Modal state changed:', {
    //   modalVisible,
    //   selectedDocumentUrl,
    //   isJSIAvailable,
    //   isInitialized,
    //   });
  }, [modalVisible, selectedDocumentUrl, isJSIAvailable, isInitialized]);

  // 🚀 JSI Initialization and Performance Monitoring
  useEffect(() => {
    const initializeJSI = async () => {
      // console.log('🚀 DocumentDetailList: JSI initialization check:', {
      //   isInitialized,
      //   isJSIAvailable,
      //   hasPDFJSI: !!PDFJSI,
      //   });

      if (isInitialized) {
        if (isJSIAvailable && PDFJSI) {
          // console.log(
          //   '🚀 DocumentDetailList: JSI initialized successfully - High performance mode enabled!',
          //   );

          try {
            // Get JSI statistics
            const stats = await PDFJSI.getJSIStats();
            setJsiStats(stats);

            // Set performance mode based on JSI availability
            setJsiPerformanceMode('jsi');

            // console.log('🚀 DocumentDetailList: JSI Stats:', {
            //   version: stats?.version,
            //   performanceLevel: stats?.performanceLevel,
            //   directMemoryAccess: stats?.directMemoryAccess,
            //   bridgeOptimized: stats?.bridgeOptimized,
            //   });
          } catch (error) {
            console.error(
              '🚀 DocumentDetailList: Error getting JSI stats:',
              error,
            );
            setJsiPerformanceMode('bridge');
          }
        } else {
          // console.log(
          //   '🚀 DocumentDetailList: JSI not available - Using bridge mode',
          //   );
          setJsiPerformanceMode('bridge');
        }

        // Mark JSI initialization as complete (whether JSI is available or not)
        setJsiInitializationComplete(true);
      } else {
        // console.log('🚀 DocumentDetailList: JSI still initializing...');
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
          // console.log(
          //   '🚀 DocumentDetailList: Checking JSI availability directly...',
          //   );
          const isAvailable = await PDFJSI.checkJSIAvailability();

          if (isAvailable) {
            // console.log(
            //   '🚀 DocumentDetailList: JSI detected directly - Setting to JSI mode',
            //   );
            setJsiPerformanceMode('jsi');

            // 🧪 Test JSI functionality
            await testJSIFunctionality();
          } else {
            // console.log(
            //   '🚀 DocumentDetailList: JSI not available directly - Setting to bridge mode',
            //   );
            setJsiPerformanceMode('bridge');
          }

          // Mark JSI initialization as complete
          setJsiInitializationComplete(true);
        } catch (error) {
          // console.log(
          //   '🚀 DocumentDetailList: JSI check failed - Using bridge mode',
          //   );
          setJsiPerformanceMode('bridge');
          setJsiInitializationComplete(true);
        }
      }
    };

    // Run after a short delay to allow for hook initialization
    const timer = setTimeout(checkJSIDirectly, 1000);
    return () => clearTimeout(timer);
  }, [PDFJSI]);

  // 🚀 Fallback: Ensure JSI initialization completes even if modules fail to load
  // This prevents the shimmer loader from staying stuck
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (!jsiInitializationComplete) {
        // console.log('🚀 DocumentDetailList: Setting JSI initialization complete as fallback');
        setJsiInitializationComplete(true);
        setJsiPerformanceMode('bridge');
      }
    }, 3000); // 3 second fallback timeout

    return () => clearTimeout(fallbackTimer);
  }, [jsiInitializationComplete]);

  // 🧪 Test JSI functionality
  const testJSIFunctionality = async () => {
    if (!PDFJSI) return;

    try {
      // console.log('🧪 Testing JSI functionality...');

      // Test 1: Get JSI stats
      const stats = await PDFJSI.getJSIStats();
      // console.log('🧪 JSI Stats test:', stats);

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
        // console.log(
        //   `🧪 JSI Method ${method}: ${methodExists ? '✅ Available' : '❌ Missing'
        //   }`,
        //   );
      }

      // console.log('🧪 JSI functionality test completed successfully!');
    } catch (error) {
      // console.log(
      //   '🧪 JSI functionality test failed:',
      //   (error as Error).message,
      //   );
    }
  };

  // API calling logic for document list (OPTIMIZED)
  useEffect(() => {
    if (documentsData?.item?.SapId) {
      setLoadingDocs(true);

      // console.log('📌 DocumentDetailList: Fetching document list (OPTIMIZED)');
      // console.log('📌 DocumentDetailList: SapId:', documentsData.item.SapId);
      // console.log('📌 DocumentDetailList: SalesOffice:', documentsData.item.SalesOffice);

      // Validate SapId early and inform user
      const sapId = documentsData.item.SapId;
      if (!sapId || typeof sapId !== 'string' || sapId.trim().length < 6) {
        Alert.alert(
          'Missing Booking ID',
          'Your account does not have a valid Booking/SAP ID linked. Some document data may be unavailable. Please contact support.',
          [{text: 'OK'}],
        );
      }

      // Get salesOffice from documentsData for dynamic SAP instance routing
      const salesOffice = documentsData.item.SalesOffice;

      // Dispatch directly - retry and caching handled by sapApiClient
      dispatch(
        getSapDocumentList({
          documentNumber: documentsData.item.SapId,
          salesOffice: salesOffice,
        }),
      )
        .unwrap()
        .then((result: any) => {
          // console.log(
          //   '✅ DocumentDetailList: Document list fetched successfully:',
          //   result,
          //   );
          setLoadingDocs(false);
        })
        .catch((error: any) => {
          console.error(
            '❌ DocumentDetailList: Document list fetch failed:',
            error,
          );
          setLoadingDocs(false);
          const sapIdHint = sapId ? `\nSapId: ${sapId}` : '';
          Alert.alert(
            'SAP Error',
            `Unable to fetch document list from SAP.${sapIdHint}\nPlease try again later or contact support.`,
            [{text: 'OK'}],
          );
        });
    } else {
      // console.log(
      //   '📌 DocumentDetailList: No SapId available, skipping document list fetch',
      //   );
      setLoadingDocs(false);
      Alert.alert(
        'Missing Booking ID',
        'Your account does not have a valid Booking/SAP ID linked. Document data may be unavailable. Please contact support.',
        [{text: 'OK'}],
      );
    }
  }, [documentsData?.item?.SapId, dispatch]);

  // Check storage permissions on component mount
  useEffect(() => {
    const checkPermissionsOnMount = async () => {
      if (!permissionCheckedStorage) {
        await ensureStoragePermission();
      }
    };

    checkPermissionsOnMount();
  }, [permissionCheckedStorage]);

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
        // console.log('🚀 JSI: Optimizing memory for all PDF instances');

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

        // console.log(
        //   `🚀 JSI: Memory optimization completed for ${optimizedCount} instances`,
        //   );
      }
    } catch (error) {
      console.error('🚀 Error optimizing memory:', error);
    }
  };

  // Cleanup function to handle TextInput focus and JSI instances on unmount
  useEffect(() => {
    return () => {
      // Ensure TextInput is properly blurred when component unmounts
      if (invoiceNumberRef.current) {
        invoiceNumberRef.current.blur();
      }

      // 🚀 Cleanup JSI instances
      if (isJSIAvailable) {
        try {
          // console.log('🚀 JSI: Cleaning up PDF instances on component unmount');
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
        // Screen unfocused - cleanup
        // console.log('📌 DocumentDetailList: Screen lost focus, cleaning up');

        // Reset loading states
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
    if (activeTab !== 'My Documents') {
      if (item?.view_url) {
        // console.log('🌐 Opening Property Document (via view_url):', item.view_url);

        // Directly set the SharePoint/Drive link to open in WebView
        setSelectedDocumentUrl(item.view_url);
        setModalVisibleWebView(true);
      } else {
        Alert.alert(
          'Error',
          'No document link available for this property document.',
        );
      }
      return;
    }

    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;
    const pdfId = `pdf_${DocumentNumber}_${DocumentType}`;

    // 🚀 Step 1: Check local file cache first (FASTEST - ~50-100ms)
    if (isCacheReady) {
      try {
        // console.log('📄 Checking file cache for document:', {
        //   documentNumber: DocumentNumber,
        //   documentType: DocumentType,
        //   fileName: item.FileName,
        //   });

        const cachedData = await getCachedPDF(DocumentNumber, DocumentType);
        if (cachedData) {
          // console.log(
          //   '🚀 PDF Cache: Cache HIT! Loading from local storage (~50-100ms)',
          //   );

          // 🚀 If JSI is available, create PDF instance and preload pages for better performance
          if (isJSIAvailable && jsiPerformanceMode === 'jsi') {
            try {
              // console.log(
              //   '🚀 JSI: Creating PDF instance and preloading pages for cached document',
              //   );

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
              // console.log(
              //   '🚀 JSI: Page metrics retrieved for cached document:',
              //   metrics,
              //   );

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
          // console.log(
          //   '📄 PDF Cache: Cache MISS for document:',
          //   DocumentNumber,
          //   DocumentType,
          //   );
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
      // console.log('📄 Using cached Content field for document:', {
      //   documentNumber: DocumentNumber,
      //   documentType: DocumentType,
      //   contentSize: item.Content.length,
      //   fileName: item.FileName,
      //   performanceMode: jsiPerformanceMode,
      //   });

      // 🚀 Cache this data for future use
      if (isCacheReady) {
        try {
          await cachePDF(
            DocumentNumber,
            DocumentType,
            item.FileName,
            item.Content,
          );
          // console.log('📄 PDF Cache: Cached Content field data for future use');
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
          // console.log(
          //   '🚀 JSI: Creating PDF instance and preloading pages for enhanced performance',
          //   );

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
          // console.log('🚀 JSI: Page metrics retrieved:', metrics);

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

    // If no Content field, fetch document via API (OPTIMIZED)
    setLoadingDocId(DocumentType); // mark which doc is loading
    setLoading(true);
    // console.log('📄 Fetching document via API (OPTIMIZED):', {
    //   documentNumber: DocumentNumber,
    //   documentType: DocumentType,
    //   performanceMode: jsiPerformanceMode,
    //   });

    // Dispatch directly - retry and caching handled by sapApiClient
    dispatch(
      getSapDocument({
        documentNumber: DocumentNumber,
        documentType: DocumentType,
        salesOffice: documentsData.item.SalesOffice,
      }),
    )
      .unwrap()
      .then(async (res: any) => {
        // console.log('📄 Document fetch successful:', {
        //   documentNumber: res.documentNumber,
        //   documentType: res.documentType,
        //   fileName: res.fileName,
        //   base64Length: res.pdfBase64?.length,
        //   isFallback: res.isFallback,
        //   performanceMode: jsiPerformanceMode,
        //   });

        // 🚀 Cache the fetched PDF data for future use (SLOWEST - ~19 seconds, but cached for next time)
        if (isCacheReady && res.pdfBase64 && !res.isFallback) {
          try {
            await cachePDF(
              DocumentNumber,
              DocumentType,
              res.fileName,
              res.pdfBase64,
            );
            // console.log(
            //   '📄 PDF Cache: Successfully cached API-fetched PDF for future use',
            //   );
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
            // console.log(
            //   '🚀 JSI: Optimizing document for high-performance rendering',
            //   );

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
            // console.log(
            //   '🚀 JSI: Page metrics retrieved for optimization:',
            //   metrics,
            //   );

            // Set optimal render quality based on document size
            const documentSize = res.pdfBase64.length;
            const renderQuality = documentSize > 1000000 ? 2 : 3; // Lower quality for large docs
            await setRenderQuality(pdfId, renderQuality);

            // Update performance metrics
            await updatePerformanceMetrics(pdfId);

            // console.log('🚀 JSI: Document optimization completed successfully');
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
            [{text: 'OK'}],
          );
        }
      })
      .catch((err: any) => {
        console.error('❌ Error fetching document:', err);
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
          }
        }

        // Add SapId context to error message
        const sapIdHint = DocumentNumber
          ? `\nDocument ID: ${DocumentNumber}`
          : '';
        Alert.alert('Error', errorMessage + sapIdHint);
      });
  };

  // TDS Upload Functions
  const validateInvoiceNumber = (number: string) => {
    const trimmedNumber = number.trim();

    if (trimmedNumber === '') {
      setInvoiceNumberError('');
      return false;
    }

    // Check if invoice number contains only alphanumeric characters and common separators
    const invoiceRegex = /^[A-Za-z0-9\-_\s]+$/;
    if (!invoiceRegex.test(trimmedNumber)) {
      setInvoiceNumberError(
        'Invoice number can only contain letters, numbers, hyphens, underscores, and spaces',
      );
      return false;
    }

    // Check minimum length (at least 3 characters)
    if (trimmedNumber.length < 3) {
      setInvoiceNumberError(
        'Invoice number must be at least 3 characters long',
      );
      return false;
    }

    // Check maximum length
    if (trimmedNumber.length > 50) {
      setInvoiceNumberError('Invoice number cannot exceed 50 characters');
      return false;
    }

    setInvoiceNumberError('');
    return true;
  };

  const isInvoiceNumberValid = (number: string) => {
    const trimmedNumber = number.trim();
    const isValid =
      trimmedNumber !== '' &&
      /^[A-Za-z0-9\-_\s]+$/.test(trimmedNumber) &&
      trimmedNumber.length >= 3 &&
      trimmedNumber.length <= 50;

    // console.log('🔍 Invoice validation:', { number: trimmedNumber, isValid });
    return isValid;
  };

  const validateFile = (file: any) => {
    if (!file) {
      setFileError('');
      return false;
    }

    // ✅ Check file size (4MB UI limit)
    // Base64 encoding increases size by ~33%. We still enforce a separate
    // base64 character limit before upload to keep within backend limits.
    const maxSizeInBytes = 4.2 * 1024 * 1024; // = 4,403,819 bytes
    const SAFE_BASE64_LIMIT = Math.floor(4.2 * 1024 * 1024 * 4 / 3); // ≈ 5,871,758
  // In validateFile and isFileValid functions:
  if (file.size > maxSizeInBytes) {
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    setFileError(`File size (${fileSizeMB}MB) exceeds the 4MB limit`);
    Alert.alert(
      'File Too Large',
      `The selected file (${fileSizeMB}MB) exceeds the 4MB limit for TDS uploads. Please select a smaller file or compress it.`,
      [{text: 'OK'}],
    );
    return false;
  }

    // Check file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
    ];
    const fileExtension = file.name?.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['pdf', 'jpeg', 'jpg', 'png'];

    const isValidType =
      allowedTypes.includes(file.type) ||
      (fileExtension && allowedExtensions.includes(fileExtension));

    if (!isValidType) {
      setFileError('Only PDF, JPEG, and PNG files are allowed');
      return false;
    }

    setFileError('');
    return true;
  };

  const isFileValid = (file: any) => {
    if (!file) return false;

    // ✅ Check file size (4MB limit - server base64 string limit is 6M chars)
    const maxSizeInBytes = 4.05 * 1024 * 1024; // 4MB
    if (file.size > maxSizeInBytes) return false;

    // Check file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
    ];
    const fileExtension = file.name?.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['pdf', 'jpeg', 'jpg', 'png'];

    const isValidType =
      allowedTypes.includes(file.type) ||
      (fileExtension && allowedExtensions.includes(fileExtension));

    return isValidType;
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

      // console.log('Checking available settings URLs:');
      for (const url of urls) {
        try {
          const canOpen = await Linking.canOpenURL(url);
          // console.log(`${url}: ${canOpen ? 'Available' : 'Not available'}`);
        } catch (error: any) {
          // console.log(`${url}: Error checking - ${error.message}`);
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
              // console.log(`Successfully opened settings with URL: ${url}`);
              return;
            }
          } catch (urlError: any) {
            // console.log(`Failed to open URL ${url}:`, urlError);
            continue;
          }
        }

        // If all URLs fail, show manual instructions
        Alert.alert(
          'Open Settings Manually',
          'Please go to:\n\nSettings > Privacy & Security > Photos\n\nThen find "Ramky" and enable photo access.',
          [
            {text: 'OK'},
            {
              text: 'Try Again',
              onPress: () => {
                // Try one more time with a simpler approach
                Linking.openURL('App-Prefs:root=General').catch(() => {
                  // console.log('Final attempt to open settings failed');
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
        [{text: 'OK'}],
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
        // ✅ Android 13+ (API 33+) - Using Storage Access Framework (SAF)
        // @react-native-documents/picker uses SAF which doesn't require runtime permissions
        // This complies with Google Play's Photo and Video Permissions policy
        // No permissions needed - the system document picker handles access
        return true;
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
                [{text: 'OK'}],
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
                {text: 'Cancel', style: 'cancel'},
                {
                  text: 'Open Settings',
                  onPress: () => {
                    // You can use Linking.openSettings() here if needed
                    // console.log('User should open settings');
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
    // console.log('🔍 Invoice number changing:', {
    //   text,
    //   currentValue: invoiceNumber,
    //   });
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
        // console.log('Permission denied or not granted');
        setCheckingPermissions(false);
        setPermissionDenied(true);

        // Show a helpful message to the user
        Alert.alert(
          'Permission Required',
          'File access permission is required to select documents. You can try again or enable the permission in your device settings.',
          [{text: 'OK', style: 'default'}],
        );
        return; // Don't proceed if permission is not granted
      }

      // Reset permission denied state if permission is granted
      setPermissionDenied(false);

      // console.log('Permission granted, proceeding with file picker');
      setCheckingPermissions(false);

      // Try different configurations for iOS
      let pickerConfig;

      if (Platform.OS === 'ios') {
        pickerConfig = {
          type: [
            'com.adobe.pdf', // PDF
            'public.text', // Plain text files
            'public.image', // Images
            'public.data', // Generic data
            'public.content', // Generic content
          ],
          allowMultiSelection: false,
          mode: 'open' as const,
          presentationStyle: 'pageSheet' as const,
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

      // console.log('Using picker config:', pickerConfig);
      let results;

      try {
        results = await pick(pickerConfig);
      } catch (firstError) {
        // console.log(
        //   'First picker attempt failed, trying fallback:',
        //   firstError,
        //   );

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
              // console.log('Trying fallback config:', fallbackConfig);
              results = await pick(fallbackConfig);
              break; // If successful, break out of the loop
            } catch (fallbackError) {
              // console.log('Fallback config failed:', fallbackError);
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
        // console.log('Selected file:', file);

        try {
          let fileUri = file.uri;
          let base64Data: string;

          // Try to read the file directly first
          try {
            base64Data = await RNFetchBlob.fs.readFile(file.uri, 'base64');
            fileUri = file.uri;
            // console.log('Successfully read file directly from:', file.uri);
          } catch (directReadError) {
            // console.log(
            //   'Direct read failed, creating local copy:',
            //   directReadError,
            //   );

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
              // console.log(
              //   'Successfully created local copy at:',
              //   localCopy.localUri,
              //   );
            } else {
              throw new Error(
                localCopy.copyError || 'Failed to create local copy',
              );
            }
          }

          // console.log('File processed successfully:', {
          //   name: file.name,
          //   size: file.size,
          //   uri: fileUri,
          //   base64Length: base64Data.length,
          //   });

          // Create file object for validation
          const fileObject = {
            name: file.name || 'Document.pdf',
            uri: fileUri,
            type: file.type || 'application/pdf',
            size: file.size || 0,
            base64Data: base64Data,
          };

          // Validate the selected file
          const isValidFile = validateFile(fileObject);

          if (isValidFile) {
            setSelectedTDSFile(fileObject);
            setPermissionDenied(false);

            Alert.alert(
              'Success',
              `File selected: ${file.name || 'Document.pdf'}\nSize: ${(
                (file.size || 0) / 1024
              ).toFixed(2)} KB`,
            );
          } else {
            // File validation failed, show error
            Alert.alert(
              'Invalid File',
              fileError ||
                'Please select a valid file (PDF, JPEG, or PNG under 4MB)',
            );
          }
        } catch (fileError: any) {
          console.error('Error processing file:', fileError);
          Alert.alert(
            'Error',
            `Failed to process file: ${fileError.message || 'Unknown error'}`,
          );
        }
      } else {
        // console.log('User dismissed picker');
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
        // console.log('User canceled file picker');
        return;
      }

      // Handle iOS-specific errors
      if (Platform.OS === 'ios' && error.message?.includes('3072')) {
        // console.log('iOS document picker canceled by user');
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

    // Validate file
    if (!selectedTDSFile) {
      Alert.alert('Error', 'Please select a file first.');
      return;
    }

    if (!isFileValid(selectedTDSFile)) {
      Alert.alert(
        'Error',
        fileError ||
          'Please select a valid file (PDF, JPEG, or PNG under 6MB).',
      );
      return;
    }

    // Validate invoice number
    if (!invoiceNumber.trim()) {
      Alert.alert('Error', 'Please enter an invoice number.');
      return;
    }

    if (!isInvoiceNumberValid(invoiceNumber)) {
      Alert.alert(
        'Error',
        invoiceNumberError || 'Please enter a valid invoice number.',
      );
      return;
    }

    // Get project name from documentsData
    const projectName = documentsData?.item?.project_name;
    if (!projectName) {
      Alert.alert('Error', 'Project information not found. Please try again.');
      return;
    }

    setUploadingTDS(true);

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

      // ✅ Validate base64 string length per backend limit (6,000,000 chars)
      // Keep a small safety buffer to avoid 500 errors from server
      const SAFE_BASE64_LIMIT = 5950000; // chars (~4.25MB original)

      // Debug logs for size calculations
      const estimatedOriginalBytes = Math.round((fileData.length * 3) / 4);
      const estimatedOriginalMB = (estimatedOriginalBytes / (1024 * 1024)).toFixed(2);
      const limitOriginalMB = (((SAFE_BASE64_LIMIT * 3) / 4) / (1024 * 1024)).toFixed(2);
      console.log('📦 TDS Upload (UI) size check', {
        base64Length: fileData.length,
        estimatedOriginalBytes,
        estimatedOriginalMB,
        SAFE_BASE64_LIMIT,
        limitOriginalMB,
      });
      if (fileData.length > SAFE_BASE64_LIMIT) {
        const fileSizeMB = ((fileData.length * 3) / 4 / (1024 * 1024)).toFixed(
          1,
        );
        const maxSizeMB = ((SAFE_BASE64_LIMIT * 3) / 4 / (1024 * 1024)).toFixed(
          1,
        );
        Alert.alert(
          'File Too Large',
          `File is ${fileSizeMB}MB. Server limit allows ~${maxSizeMB}MB (≈ 6,000,000 base64 chars). Please compress below this size or select a smaller file.`,
        );
        setUploadingTDS(false);
        return;
      }

      // Get user email from Redux state
      const userEmail =
        userInfo?.customerData?.matchedUser?.Email || userInfo?.email || '';

      if (!userEmail) {
        Alert.alert('Error', 'User email not found. Please login again.');
        setUploadingTDS(false);
        return;
      }

      // console.log(
      //   '📌 DocumentDetailList: Uploading TDS document (OPTIMIZED):',
      //   {
      //   userEmail,
      //   projectName: projectName,
      //   invoiceNumber: invoiceNumber.trim(),
      //   fileName: selectedTDSFile.name,
      //   fileSize: selectedTDSFile.size,
      //   base64Length: fileData.length,
      //   },
      //   );

      // Dispatch directly - retry handled by thunk
      const result = await dispatch(
        uploadTDSDocument({
          userEmail,
          projectName: projectName,
          invoiceNumber: invoiceNumber.trim(),
          fileBody: fileData,
        }),
      ).unwrap();

      // console.log('✅ DocumentDetailList: TDS upload successful:', result);

      // Show glassmorphism success modal instead of alert
      setSuccessModalVisible(true);

      // Clear form and close modal
      setSelectedTDSFile(null);
      setInvoiceNumber('');
      setInvoiceNumberError('');
      setFileError('');
      setTdsModalVisible(false);
    } catch (error: any) {
      console.error('❌ DocumentDetailList: TDS upload error:', error);
      Alert.alert(
        'Error',
        `Failed to upload TDS document: ${error.message || 'Unknown error'}`,
      );
    } finally {
      setUploadingTDS(false);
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
    setFileError('');
    setPermissionDenied(false);
    setCheckingPermissions(false);
  };

  // Storage Permission Functions for Download
  const checkStoragePermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 30) {
          // console.log('✅ Android 11+ detected, no storage permission needed');
          try {
            const testPath = `/storage/emulated/0/Download/test_${Date.now()}.txt`;
            await RNFetchBlob.fs.writeFile(testPath, 'test', 'utf8');
            await RNFetchBlob.fs.unlink(testPath);
            // console.log('✅ Public Downloads folder accessible');
            return true;
          } catch (error) {
            // console.log('❌ Public Downloads folder not accessible:', error);
            return false;
          }
        }

        const permission = PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
        const status = await check(permission);
        // console.log('🔍 Android storage permission check:', status);
        return status === RESULTS.GRANTED;
      } else {
        try {
          const testPath = `${RNFetchBlob.fs.dirs.DocumentDir}/test.txt`;
          await RNFetchBlob.fs.writeFile(testPath, 'test', 'utf8');
          await RNFetchBlob.fs.unlink(testPath);
          // console.log('✅ iOS Documents directory accessible');
          return true;
        } catch (error) {
          // console.log('❌ iOS Documents directory not accessible:', error);
          return false;
        }
      }
    } catch (error) {
      console.error('❌ Error checking storage permission:', error);
      return false;
    }
  };

  const requestStoragePermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 30) {
          // console.log('✅ Android 11+ detected, no permission request needed');
          return true;
        }

        const permission = PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
        const granted = await request(permission);

        const isGranted = granted === RESULTS.GRANTED;
        // console.log('🔍 Android storage permission request result:', isGranted);
        return isGranted;
      } else {
        Alert.alert(
          'File Access Required',
          'To download PDF files, please ensure file sharing is enabled for this app in your device settings.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ],
        );
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting storage permission:', error);
      return false;
    }
  };

  const ensureStoragePermission = async (): Promise<boolean> => {
    try {
      const hasPermission = await checkStoragePermission();
      if (hasPermission) {
        setHasStoragePermission(true);
        setPermissionCheckedStorage(true);
        return true;
      }

      const granted = await requestStoragePermission();
      setHasStoragePermission(granted);
      setPermissionCheckedStorage(true);

      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Storage permission is required to download PDF files. Please grant the permission and try again.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Try Again',
              onPress: () => ensureStoragePermission(),
            },
          ],
        );
      }

      return granted;
    } catch (error) {
      console.error('❌ Error ensuring storage permission:', error);
      setHasStoragePermission(false);
      setPermissionCheckedStorage(true);
      return false;
    }
  };

  // Download handler for My Documents (SAP Documents)
  const handleDownloadMyDocument = async (item: any, index: number) => {
    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;
    const documentId = `${DocumentNumber}_${DocumentType}`;

    try {
      console.log('📥 Starting download for My Document:', {
        documentId,
        DocumentNumber,
        DocumentType,
        FileName: item.FileName,
      });

      setDownloadLoading(prev => ({...prev, [documentId]: true}));

      // ✅ Ensure we have permission (for Android)
      const hasPermission = await ensureStoragePermission();
      if (!hasPermission) {
        console.log('❌ Storage permission not granted');
        setDownloadLoading(prev => ({...prev, [documentId]: false}));
        return;
      }

      // ✅ Validate data
      if (!DocumentNumber || !DocumentType) {
        Alert.alert('Error', 'Document information is incomplete.');
        setDownloadLoading(prev => ({...prev, [documentId]: false}));
        return;
      }

      // ✅ Check if content is cached or needs to be fetched
      let base64Content: string;
      if (
        item.Content &&
        typeof item.Content === 'string' &&
        item.Content.length > 100
      ) {
        console.log('📄 Using cached Content field for download');
        base64Content = item.Content;
      } else {
        console.log('📄 Fetching document from SAP API for download');
        const response = await dispatch(
          getSapDocument({
            documentNumber: DocumentNumber,
            documentType: DocumentType,
            salesOffice: documentsData.item.SalesOffice,
          }),
        ).unwrap();

        base64Content = response.pdfBase64;

        if (response.isFallback) {
          Alert.alert(
            'Document Notice',
            'The original document is currently unavailable. A placeholder document has been generated.',
            [{text: 'OK'}],
          );
        }
      }

      // ✅ Validate base64
      if (!base64Content || base64Content.length === 0) {
        throw new Error('PDF document is empty or not available');
      }

      // ✅ Generate file name
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `${item.FileName.replace(
        /\.[^/.]+$/,
        '',
      )}_${timestamp}.pdf`;

      // ✅ Set file path (Android vs iOS)
      let downloadPath: string;
      if (Platform.OS === 'android') {
        downloadPath = `/storage/emulated/0/Download/${fileName}`;
      } else {
        downloadPath = `${RNFetchBlob.fs.dirs.DocumentDir}/${fileName}`;
      }

      console.log('📁 Saving document to:', downloadPath);

      // ✅ Write the file
      await RNFetchBlob.fs.writeFile(downloadPath, base64Content, 'base64');
      console.log('✅ Document downloaded successfully');

      setDownloadLoading(prev => ({...prev, [documentId]: false}));

      // ✅ Show success modal
      setDownloadModalData({
        fileName: fileName,
        location:
          Platform.OS === 'android'
            ? 'System Downloads folder'
            : 'Documents folder',
      });

      console.log('📢 Preparing to fire Notifee notification...');

      // ✅ Create Notification Channel (Android)
      await notifee.createChannel({
        id: 'download-channel',
        name: 'Download Notifications',
        importance: AndroidImportance.HIGH,
      });

      // ✅ Fire the local notification (cross-platform)
      await notifee.displayNotification({
        id: String(Math.floor(Math.random() * 100000)),
        title: 'Download Complete 📄',
        body: `${fileName} downloaded successfully`,
        data: {filePath: downloadPath, fileName},

        android: {
          channelId: 'download-channel',
          smallIcon: 'ic_launcher', // must exist in res/mipmap-*
          pressAction: {
            id: 'open-file', // handle tap in App.tsx
          },
          importance: AndroidImportance.HIGH,
          sound: 'default',
          autoCancel: true,
        },

        ios: {
          sound: 'default',
        },
      });

      console.log('✅ Notification fired successfully via Notifee');

      setDownloadSuccessModalVisible(true);

      // ✅ Optional (auto-open file on iOS)
      if (Platform.OS === 'ios') {
        try {
          await FileViewer.open(downloadPath);
        } catch (err) {
          console.log('❌ Error opening file automatically on iOS:', err);
        }
      }
    } catch (error: any) {
      console.error('❌ Error downloading My Document:', error);
      setDownloadLoading(prev => ({...prev, [documentId]: false}));

      Alert.alert(
        'Download Failed',
        error.message || 'Failed to download document. Please try again.',
        [{text: 'OK'}],
      );
    }
  };

  // Download handler for Project Documents
  const handleDownloadProjectDocument = async (item: any, index: number) => {
    const documentId = `${index}_${item?.name}`;

    try {
      console.log('📥 Starting download for project document:', {
        documentId,
        name: item?.name,
        view_url: item?.view_url,
      });

      setDownloadLoading(prev => ({...prev, [documentId]: true}));

      const hasPermission = await ensureStoragePermission();
      if (!hasPermission) {
        console.log('❌ Storage permission not granted');
        setDownloadLoading(prev => ({...prev, [documentId]: false}));
        return;
      }

      // ✅ Fallback to view_url if download_url is not provided
      let downloadUrl = item?.download_url || item?.view_url;
      if (!downloadUrl) {
        Alert.alert('Error', 'No download link available for this document.');
        setDownloadLoading(prev => ({...prev, [documentId]: false}));
        return;
      }

      // ✅ Handle SharePoint / OneDrive URL transformation
      if (
        downloadUrl.includes('sharepoint.com') ||
        downloadUrl.includes('1drv.ms') ||
        downloadUrl.includes('onedrive.live.com')
      ) {
        console.log(
          '📎 Detected Microsoft URL, transforming to direct download link',
        );

        // Replace "guestaccess.aspx" or "view.aspx" with "download.aspx"
        if (downloadUrl.includes('guestaccess.aspx')) {
          downloadUrl = downloadUrl.replace(
            'guestaccess.aspx',
            'download.aspx',
          );
        } else if (downloadUrl.includes('view.aspx')) {
          downloadUrl = downloadUrl.replace('view.aspx', 'download.aspx');
        }

        // Add ?download=1 if not present
        if (!downloadUrl.includes('download=1')) {
          const separator = downloadUrl.includes('?') ? '&' : '?';
          downloadUrl = `${downloadUrl}${separator}download=1`;
        }

        console.log('📎 Final Download URL:', downloadUrl);
      }

      const fileName = item?.name || `Document_${Date.now()}.pdf`;
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const sanitizedFileName = `${fileName.replace(
        /\.[^/.]+$/,
        '',
      )}_${timestamp}.pdf`;

      let downloadPath: string;
      if (Platform.OS === 'android') {
        downloadPath = `/storage/emulated/0/Download/${sanitizedFileName}`;
      } else {
        downloadPath = `${RNFetchBlob.fs.dirs.DocumentDir}/${sanitizedFileName}`;
      }

      console.log('📁 Download details:', {
        downloadPath,
        downloadUrl,
        fileName: sanitizedFileName,
      });

      // ✅ Start file download
      const response = await RNFetchBlob.config({fileCache: false}).fetch(
        'GET',
        downloadUrl,
        {Accept: 'application/pdf,application/octet-stream,*/*'},
      );

      const contentType =
        response.info().headers['Content-Type'] ||
        response.info().headers['content-type'] ||
        '';

      if (
        !contentType.includes('pdf') &&
        !contentType.includes('octet-stream')
      ) {
        const text = await response.text();
        console.warn('⚠️ Non-PDF response received', contentType);
        console.log('📄 Response snippet:', text.substring(0, 200));
        throw new Error(`Invalid file type: ${contentType}`);
      }

      const base64Content = await response.base64();
      if (!base64Content?.startsWith('JVBERi')) {
        throw new Error('Downloaded content is not a valid PDF file.');
      }

      await RNFetchBlob.fs.writeFile(downloadPath, base64Content, 'base64');
      console.log('✅ PDF downloaded successfully to:', downloadPath);

      setDownloadLoading(prev => ({...prev, [documentId]: false}));

      // ✅ Show local notification using Notifee
      await notifee.createChannel({
        id: 'download-channel',
        name: 'Downloads',
        importance: AndroidImportance.HIGH,
      });

      await notifee.displayNotification({
        title: '📄 Download Complete',
        body: `${fileName} downloaded successfully`,
        android: {
          channelId: 'download-channel',
          smallIcon: 'ic_launcher', // must exist in res/mipmap-*
          pressAction: {
            id: 'open-file', // handle tap in App.tsx
          },
          importance: AndroidImportance.HIGH,
          sound: 'default',
          autoCancel: true,
        },

        ios: {
          sound: 'default',
        },
        data: {filePath: downloadPath, fileName},
      });

      // ✅ Show in-app success modal (if applicable)
      setDownloadModalData({
        fileName: sanitizedFileName,
        location:
          Platform.OS === 'android'
            ? 'System Downloads folder'
            : 'Documents folder',
      });
      setDownloadSuccessModalVisible(true);
    } catch (error: any) {
      console.error('❌ Error downloading project document:', error);
      setDownloadLoading(prev => ({...prev, [documentId]: false}));

      let errorMessage =
        error.message || 'Failed to download PDF document. Please try again.';
      if (error.message?.includes('Invalid file type')) {
        errorMessage +=
          '\n\nThe document link might be a preview/view link. Please contact support.';
      }

      Alert.alert('Download Failed', errorMessage, [{text: 'OK'}]);
    }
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
        style={{width: wp('100')}}>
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
            documents.map((item, index) => {
              const isMyDocuments = activeTab === 'My Documents';
              const documentId = isMyDocuments
                ? `${item.SalesDocument}_${item.DocumentType}`
                : `${index}_${item?.name}`;

              return (
                <View key={item.id ?? index} style={styles.row}>
                  <BaseText style={styles.itemBaseText} numberOfLines={2}>
                    {item?.FileName || item?.name}
                  </BaseText>
                  <View style={styles.iconContainer}>
                    {/* View Icon */}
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
                        <View style={styles.eyeIcon}>
                          <Imagepath.EyeFullIcon width={28} height={28} />
                        </View>
                      ) : (
                        <View style={styles.eyeIcon}>
                          <Imagepath.EyeFullIcon width={28} height={28} />
                        </View>
                      )}
                    </TouchableOpacity>

                    {/* Download Icon - Only for My Documents */}
                    {isMyDocuments && (
                      <TouchableOpacity
                        onPress={() => handleDownloadMyDocument(item, index)}
                        style={[
                          styles.downloadIconButton,
                          !hasStoragePermission &&
                            permissionCheckedStorage &&
                            styles.iconButtonDisabled,
                        ]}
                        disabled={
                          downloadLoading[documentId] ||
                          (!hasStoragePermission && permissionCheckedStorage)
                        }>
                        {downloadLoading[documentId] ? (
                          <ActivityIndicator
                            size="small"
                            color={GlobalStyles.colors.White}
                          />
                        ) : !hasStoragePermission &&
                          permissionCheckedStorage ? (
                          <View style={styles.permissionIconDownload}>
                            <BaseText style={styles.permissionTextDownload}>
                              !
                            </BaseText>
                          </View>
                        ) : colors.currentTheme === 'light' ? (
                          <Imagepath.DownloadIconWhite width={20} height={20} />
                        ) : (
                          <Imagepath.DownloadIconWhite width={20} height={20} />
                        )}
                      </TouchableOpacity>
                    )}
                    {activeTab === 'Project Documents' && (
                      <TouchableOpacity
                        onPress={() =>
                          handleDownloadProjectDocument(item, index)
                        }
                        style={[
                          styles.downloadIconButton,
                          !hasStoragePermission &&
                            permissionCheckedStorage &&
                            styles.iconButtonDisabled,
                        ]}
                        disabled={
                          downloadLoading[documentId] ||
                          (!hasStoragePermission && permissionCheckedStorage)
                        }>
                        {downloadLoading[documentId] ? (
                          <ActivityIndicator
                            size="small"
                            color={GlobalStyles.colors.White}
                          />
                        ) : !hasStoragePermission &&
                          permissionCheckedStorage ? (
                          <View style={styles.permissionIconDownload}>
                            <BaseText style={styles.permissionTextDownload}>
                              !
                            </BaseText>
                          </View>
                        ) : colors.currentTheme === 'light' ? (
                          <Imagepath.DownloadIconWhite width={20} height={20} />
                        ) : (
                          <Imagepath.DownloadIconWhite width={20} height={20} />
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          ) : (
            <BaseText
              style={{
                color: colors.text2,
                padding: '35%',
                fontSize: 16,
                textAlign: 'center',
                fontWeight: '700',
              }}>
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
                    placeholderTextColor={
                      colors?.currentTheme === 'dark'
                        ? '#999'
                        : GlobalStyles.colors.Black
                    }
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
                    Upload TDS Document
                  </BaseTextBold>
                  <BaseText style={styles.uploadFilesDescription}>
                    JPEG, PNG, and PDF formats up to 4MB
                  </BaseText>
                  {fileError ? (
                    <BaseText style={styles.fileErrorText}>
                      {fileError}
                    </BaseText>
                  ) : null}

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
                        {justifyContent: 'center'},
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
                    (() => {
                      const hasFile =
                        !!selectedTDSFile && isFileValid(selectedTDSFile);
                      const validInvoice = isInvoiceNumberValid(invoiceNumber);
                      const isUploading = uploadingTDS || tdsUploadLoading;
                      const isEnabled = hasFile && validInvoice && !isUploading;

                      if (isEnabled) {
                        // Enabled state: consistent blue color
                        return {
                          backgroundColor: GlobalStyles.colors.Dark_Blue,
                        };
                      } else {
                        // Disabled state: consistent gray with reduced opacity
                        return [
                          styles.uploadButtonDisabled,
                          {
                            backgroundColor: GlobalStyles.colors.Cement_Gray,
                            opacity: 0.6,
                          },
                        ];
                      }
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
                    const hasFile =
                      !!selectedTDSFile && isFileValid(selectedTDSFile);
                    const validInvoice = isInvoiceNumberValid(invoiceNumber);
                    const isUploading = uploadingTDS || tdsUploadLoading;
                    const isDisabled = !hasFile || !validInvoice || isUploading;

                    // console.log('🔍 Upload button state:', {
                    //   hasFile,
                    //   validInvoice,
                    //   isUploading,
                    //   isDisabled,
                    //   invoiceNumber,
                    //   selectedTDSFile: selectedTDSFile?.name,
                    //   fileValid: selectedTDSFile ? isFileValid(selectedTDSFile) : false,
                    //   });

                    return isDisabled;
                  })()}>
                  {uploadingTDS || tdsUploadLoading ? (
                    <ActivityIndicator size="large" color="white" />
                  ) : (
                    <BaseTextBold style={styles.uploadButtonText}>
                      Upload
                    </BaseTextBold>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </View>
      </Modal>

      {/* TDS Upload Success Glassmorphism Modal */}
      <GlassmorphismEffect
        showModal={successModalVisible}
        onPressBackDrop={() => setSuccessModalVisible(false)}>
        {/* Document with checkmark icon */}
        {/* <View style={styles.successIconContainer}> */}
        <FastImage
          source={require('../../assets/uploadFile.gif')}
          style={styles.successDocumentIcon}
        />

        <Text style={styles.successModalTitle}>TDS Uploaded Successfully!</Text>
        <Text style={styles.successModalText}>
          Your TDS document has been uploaded and recorded in the system
        </Text>
        <TouchableOpacity
          style={styles.successModalButton}
          onPress={() => setSuccessModalVisible(false)}>
          <Text style={styles.successModalButtonText}>Continue</Text>
        </TouchableOpacity>
      </GlassmorphismEffect>

      {/* Download Success Modal */}
      <GlassmorphismEffect
        showModal={downloadSuccessModalVisible}
        onPressBackDrop={() => setDownloadSuccessModalVisible(false)}>
        <View style={styles.downloadSuccessIconContainer}>
          <FastImage
            source={require('../../assets/verified_mail.gif')}
            style={styles.downloadSuccessIcon}
          />
        </View>
        <Text style={styles.downloadSuccessTitle}>Downloaded Successfully</Text>
        <Text style={styles.downloadSuccessText}>
          Your file has been downloaded to your device
        </Text>
        {downloadModalData && (
          <Text style={styles.downloadSuccessLocation}>
            Location: {downloadModalData.location}
          </Text>
        )}
        <TouchableOpacity
          style={styles.downloadSuccessButton}
          onPress={() => setDownloadSuccessModalVisible(false)}>
          <Text style={styles.downloadSuccessButtonText}>Close</Text>
        </TouchableOpacity>
      </GlassmorphismEffect>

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
        </>
      )}
      {modalVisibleWebview && (
        <Modal
          visible={modalVisibleWebview}
          animationType="slide"
          onRequestClose={() => setModalVisibleWebView(false)}>
          {selectedDocumentUrl?.startsWith('http') ? (
            // 🌐 Property Document (Drive/SharePoint)
            <WebView
              source={{uri: selectedDocumentUrl}}
              startInLoadingState
              style={{flex: 1}}
            />
          ) : (
            // 📄 SAP Document (Base64 PDF)
            <WebView
              source={{
                uri: `data:application/pdf;base64,${selectedDocumentUrl}`,
              }}
              startInLoadingState
              style={{flex: 1}}
            />
          )}
        </Modal>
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
      width: '95%',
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
    eyeIcon: {
      padding: 10,
      borderRadius: 25,
      height: 40,
      width: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.Sky_Blue,
    },
    iconContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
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
    downloadIconButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      padding: 10,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      height: 40,
      width: 40,
    },
    iconButtonDisabled: {
      backgroundColor: colors.text4,
      opacity: 0.6,
    },
    permissionIconDownload: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: GlobalStyles.colors.Primary_Red,
    },
    permissionTextDownload: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: 'bold',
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
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      marginBottom: 8,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    textInput: {
      borderWidth: 1,
      borderColor:
        colors?.currentTheme === 'dark'
          ? '#626262'
          : GlobalStyles.colors.Primary_Grey,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: RFValue(14),
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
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
    fileErrorText: {
      color: '#dc3545',
      fontSize: RFValue(12),
      marginTop: 8,
      marginLeft: 4,
      fontWeight: '500',
    },
    filePickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? '#262626'
          : GlobalStyles.colors.Light_Gray,
      padding: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor:
        colors?.currentTheme === 'dark'
          ? '#FFFFFF'
          : GlobalStyles.colors.Primary_Grey,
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
    // TDS Success Modal Styles
    successIconContainer: {
      alignSelf: 'center',
      marginTop: RFValue(20),
      marginBottom: RFValue(32),
      position: 'relative',
    },
    successDocumentIcon: {
      width: RFValue(80),
      height: RFValue(80),
      alignSelf: 'center',
    },
    successCheckmarkContainer: {
      position: 'absolute',
      bottom: -5,
      right: -5,
      backgroundColor: GlobalStyles.colors.Primary_Green,
      borderRadius: RFValue(18),
      width: RFValue(36),
      height: RFValue(36),
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: GlobalStyles.colors.White,
    },
    successCheckmark: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(18),
      fontWeight: 'bold',
    },
    successModalTitle: {
      fontSize: RFValue(20),
      fontWeight: 'bold',
      textAlign: 'center',
      marginTop: RFValue(8),
      marginBottom: RFValue(16),
      marginHorizontal: RFValue(20),
      color: GlobalStyles.colors.White,
    },
    successModalText: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      marginBottom: RFValue(32),
      marginHorizontal: RFValue(24),
      lineHeight: RFValue(20),
    },
    successModalButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: RFValue(16),
      paddingHorizontal: RFValue(40),
      borderRadius: RFValue(50),
      alignSelf: 'center',
      marginBottom: RFValue(20),
      minWidth: RFValue(160),
      maxWidth: RFValue(200),
      justifyContent: 'center',
      alignItems: 'center',
    },
    successModalButtonText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontWeight: 'bold',
      fontSize: RFValue(16),
      textAlign: 'center',
      includeFontPadding: false,
      textAlignVertical: 'center',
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
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#1C1C1E' : GlobalStyles.colors.White,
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
      borderBottomColor:
        colors?.currentTheme === 'dark' ? '#2C2C2E' : '#E0E0E0',
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#1C1C1E' : GlobalStyles.colors.White,
    },
    modalTitle: {
      fontSize: RFValue(20),
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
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
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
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
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      marginBottom: 8,
      fontWeight: '600',
    },
    uploadFilesDescription: {
      fontSize: RFValue(14),
      color:
        colors?.currentTheme === 'dark' ? '#CCCCCC' : GlobalStyles.colors.Gray,
      marginBottom: 16,
    },
    fileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors?.currentTheme === 'dark' ? '#2C2C2E' : '#E0E0E0',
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
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      fontWeight: '600',
      marginBottom: 4,
      lineHeight: 18,
    },
    fileSize: {
      fontSize: RFValue(12),
      color:
        colors?.currentTheme === 'dark' ? '#CCCCCC' : GlobalStyles.colors.Gray,
      fontWeight: '400',
    },
    deleteFileButton: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: colors?.currentTheme === 'dark' ? '#FFFFFF' : 'white',
      borderWidth: 1,
      borderColor:
        colors?.currentTheme === 'dark'
          ? '#626262'
          : GlobalStyles.colors.Primary_Grey,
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
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      marginTop: 12,
      marginBottom: 8,
    },
    filePickerSubtitle: {
      fontSize: RFValue(14),
      color:
        colors?.currentTheme === 'dark' ? '#1C1C1E' : GlobalStyles.colors.Black,
      textAlign: 'center',
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#FFFFFF' : 'transparent',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      overflow: 'hidden',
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
    // Download Success Modal Styles
    downloadSuccessIconContainer: {
      alignSelf: 'center',
      marginTop: RFValue(20),
      marginBottom: RFValue(32),
    },
    downloadSuccessIcon: {
      width: RFValue(80),
      height: RFValue(80),
      alignSelf: 'center',
    },
    downloadSuccessTitle: {
      fontSize: RFValue(20),
      fontWeight: 'bold',
      textAlign: 'center',
      marginTop: RFValue(8),
      marginBottom: RFValue(16),
      marginHorizontal: RFValue(20),
      color: GlobalStyles.colors.White,
    },
    downloadSuccessText: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      marginBottom: RFValue(16),
      marginHorizontal: RFValue(24),
      lineHeight: RFValue(20),
    },
    downloadSuccessLocation: {
      fontSize: RFValue(11),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      marginBottom: RFValue(24),
      marginHorizontal: RFValue(24),
      opacity: 0.8,
    },
    downloadSuccessButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: RFValue(16),
      paddingHorizontal: RFValue(40),
      borderRadius: RFValue(50),
      alignSelf: 'center',
      marginBottom: RFValue(20),
      minWidth: RFValue(160),
      maxWidth: RFValue(200),
      justifyContent: 'center',
      alignItems: 'center',
    },
    downloadSuccessButtonText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontWeight: 'bold',
      fontSize: RFValue(16),
      textAlign: 'center',
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
  });

export default DocumentDetailList;
