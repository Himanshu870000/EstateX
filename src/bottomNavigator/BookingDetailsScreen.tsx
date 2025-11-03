import {useNavigation} from '@react-navigation/native';
import React, {useContext, useEffect, useMemo, useState, useRef} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  AppState,
  ScrollView,
  FlatList,
  TextInput,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  PermissionsAndroid,
  Linking,
  Text,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BackButton from '../ReusableComponents/BackButton';
import BaseTextBold from '../components/Common/BaseTextBold';
import BaseText from '../components/Common/BaseText';
import SmartImage from '../components/Common/SmartImage';
import {useSelector, useDispatch} from 'react-redux';
import {
  getBookingList,
  getBookingListDetails,
  getSapDocument,
  getSapDocumentList,
  getSAPStatementOfAccount,
  fetchInvoicePDF,
  fetchPaymentPDF,
  getSAPPaymentDetails,
  executeSapApiWithRetry,
} from '../redux/Slices/authSlice/thunk';
import EmptyList from '../ReusableComponents/EmptyList';
import {RFValue} from 'react-native-responsive-fontsize';
import DocumentViewerWeb from '../ReusableComponents/DocumentViewerWeb';
import {ThemeContext} from '../theme/ThemeProvider';
import {wp} from '../Utils/Responsive';
import DocumentViewerPdf from '../ReusableComponents/DocumentViewerPdf';
import EnhancedPdfModal from '../ReusableComponents/EnhancedPdfModal';
import usePDFCache from '../hooks/usePDFCache';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import {RootState} from '../redux/store';
import {useAppDispatch} from '../screens/SplashScreen';
import {getCustomerDetails, getStatementOfAccount} from '../Api/api';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import notifee, {AndroidImportance} from '@notifee/react-native';
import RNFetchBlob from 'react-native-blob-util';
import {useFocusEffect} from '@react-navigation/native';
import BookingDetailsShimmer from '../components/Shimmer/BookingDetailsShimmer';

// 🚀 Enhanced PDF JSI Integration with Release Build Safety
// Test module resolution with detailed logging and fallback handling
let PDFJSI: any = null;
let usePDFJSI: any = null;
let isReleaseBuild = false;

// console.log('🧪 BookingDetailsScreen: Testing JSI Module Resolution...');

// Detect release build environment
try {
  isReleaseBuild = !__DEV__ && !(global as any).__DEV__; // Fixed TypeScript error
  // console.log(`🏗️ BookingDetailsScreen: Build Environment: ${isReleaseBuild ? 'RELEASE' : 'DEBUG'}`);
} catch (error) {
  isReleaseBuild = true;
  // console.log('🏗️ BookingDetailsScreen: Build Environment: UNKNOWN (assuming RELEASE)');
}

try {
  const pdfModule = require('react-native-pdf');

  // console.log('📦 BookingDetailsScreen: PDF Module loaded successfully');
  // console.log('📋 BookingDetailsScreen: Available exports:', Object.keys(pdfModule));

  // Test different ways to access JSI modules
  PDFJSI = pdfModule.PDFJSI || pdfModule.default?.PDFJSI;
  usePDFJSI = pdfModule.usePDFJSI || pdfModule.default?.usePDFJSI;

  // console.log(`🔍 BookingDetailsScreen: PDFJSI found: ${PDFJSI ? '✅' : '❌'} (type: ${typeof PDFJSI})`);
  // console.log(`🔍 BookingDetailsScreen: usePDFJSI found: ${usePDFJSI ? '✅' : '❌'} (type: ${typeof usePDFJSI})`);

  if (PDFJSI) {
    // console.log('🚀 BookingDetailsScreen: PDFJSI methods available:', Object.getOwnPropertyNames(PDFJSI));
  }

  if (!PDFJSI || !usePDFJSI) {
    // console.log('📱 BookingDetailsScreen: PDFJSI not available in static exports, using fallback');
  } else {
    // console.log('🎉 BookingDetailsScreen: PDFJSI modules loaded successfully!');
  }
} catch (error) {
  // console.log('📱 BookingDetailsScreen: PDFJSI not available, using fallback - Error:', (error as Error).message);
}

// 🚀 Release Build Safety: Create fallback JSI functions
if (isReleaseBuild && (!PDFJSI || !usePDFJSI)) {
  // console.log('🛡️ BookingDetailsScreen: RELEASE BUILD - Creating JSI fallback functions');

  PDFJSI = {
    checkJSIAvailability: async () => false,
    getJSIStats: async () => ({
      version: '1.0.0-fallback',
      performanceLevel: 'FALLBACK',
      directMemoryAccess: false,
      bridgeOptimized: false,
      jsiEnabled: false,
      availableMethods: 0,
      buildDate: '2024-01-01',
      isFallback: true,
    }),
  };

  usePDFJSI = () => ({
    isJSIAvailable: false,
    isInitialized: true,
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
  });
}

const BookingDetailsScreen = ({
  route,
}: {
  route: {params: {booking_id: string; item?: any}};
}) => {
  const [activeTab, setActiveTab] = useState('Booking Details');
  const [showViewer, setShowViewer] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [documentUri, setDocumentUri] = useState('');
  const [loadingDocs, setLoadingDocs] = useState(true); // for docs list fetch
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(
    null,
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false); // for PDF fetch
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);
  const [permissionCheckedStorage, setPermissionCheckedStorage] =
    useState<boolean>(false);
  // Payment PDF states (updated to match DocumentDetailsScreen approach)
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentDocumentUrl, setPaymentDocumentUrl] = useState<string | null>(
    null,
  );
  const [paymentPdfLoading, setPaymentPdfLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState<{
    [key: string]: boolean;
  }>({});
  const [hasStoragePermission, setHasStoragePermission] =
    useState<boolean>(false);
  const [permissionChecked, setPermissionChecked] = useState<boolean>(false);
  const [downloadSuccessModalVisible, setDownloadSuccessModalVisible] =
    useState(false);
  const [downloadModalData, setDownloadModalData] = useState<{
    fileName: string;
    location: string;
  } | null>(null);

  // Combined loading state for all three APIs
  const [apiLoadingStates, setApiLoadingStates] = useState({
    documents: false,
    payments: false,
    statement: false,
  });

  // Computed loading state - true if any API is loading
  const isInitialLoading =
    apiLoadingStates.documents ||
    apiLoadingStates.payments ||
    apiLoadingStates.statement;

  // 🚀 JSI Integration States
  const [jsiPerformanceMode, setJsiPerformanceMode] = useState<
    'auto' | 'jsi' | 'bridge'
  >('auto');
  const [jsiStats, setJsiStats] = useState<any>(null);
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

  // Abort controller for cleanup
  const abortControllerRef = useRef<AbortController | null>(null);

  const dispatch = useAppDispatch();
  const {
    userInfo,
    bookingDetails,
    sapPaymentDetails,
    loading: paymentDetailsLoading,
    sapStatementData,
  } = useSelector((state: RootState) => state.user);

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

  const {isJSIAvailable, isInitialized} = jsiHookResult;

  // State for enhanced applicant data with SAP details
  const [enhancedApplicants, setEnhancedApplicants] = useState<any[]>([]);

  // Debug logging for payment data
  // console.log('🔍 Current sapPaymentDetails state:', sapPaymentDetails);
  // console.log('🔍 Current paymentDetailsLoading state:', paymentDetailsLoading);

  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  const booking_details = bookingDetails?.booking_data?.booking_details;

  const booking_id = route?.params?.booking_id;
  const bookingItem = route?.params?.item;
  const {SapDocumentList} = useSelector((state: RootState) => state.user);

  // Use dynamic document number from route params (sapId) or fallback to booking details
  const documentNumber = (bookingItem as any)?.sapId;

  // For payment details API, use the document number that actually has payment data
  const paymentDocumentNumber = (bookingItem as any)?.sapId;

  // 🎯 CRITICAL: Memoize salesOffice from route params so it doesn't change when bookingDetails Redux updates
  const salesOfficeFromRoute = useMemo(() => {
    const salesOffice =
      (bookingItem as any)?.salesOffice || (bookingItem as any)?.SalesOffice;
    // console.log('🎯 Memoized salesOfficeFromRoute:', salesOffice);
    // console.log('🎯 bookingItem structure:', bookingItem);
    return salesOffice;
  }, [bookingItem]);

  // console.log("🔍 Using documentNumber:", documentNumber);
  // console.log("🔍 Using paymentDocumentNumber:", paymentDocumentNumber);
  // console.log("🔍 bookingItem?.sapId:", (bookingItem as any)?.sapId);
  // console.log("🔍 salesOfficeFromRoute (memoized):", salesOfficeFromRoute);
  // console.log("🔍 bookingDetails?.booking_data?.sapId:", (bookingDetails?.booking_data as any)?.sapId);
  // console.log("🔍 bookingDetails?.booking_data?.salesOffice:", (bookingDetails?.booking_data as any)?.salesOffice);
  // console.log("🔍 bookingDetails?.booking_data?.project:", bookingDetails?.booking_data?.project);
  // console.log("🔍 bookingDetails?.booking_data?.booking_id:", bookingDetails?.booking_data?.booking_id);
  // console.log("🔍 booking_id from route:", booking_id);
  // console.log("🔍 FINAL salesOffice to use:", salesOfficeFromRoute || (bookingDetails?.booking_data as any)?.salesOffice);

  // Memoize salesOffice to prevent unnecessary re-fetches
  const finalSalesOffice = useMemo(() => {
    return (
      salesOfficeFromRoute ||
      (bookingDetails?.booking_data as any)?.salesOffice ||
      bookingDetails?.booking_data?.project
    );
  }, [
    salesOfficeFromRoute,
    (bookingDetails?.booking_data as any)?.salesOffice,
    bookingDetails?.booking_data?.project,
  ]);

  // Track if we've already fetched documents for this documentNumber + salesOffice combo
  const [fetchedDocuments, setFetchedDocuments] = useState<string>('');

  useEffect(() => {
    const fetchKey = `${documentNumber}_${finalSalesOffice}`;

    // Only fetch if we haven't already fetched for this combination
    if (documentNumber && finalSalesOffice && fetchKey !== fetchedDocuments) {
      setLoadingDocs(true);
      setApiLoadingStates(prev => ({...prev, documents: true}));
      setFetchedDocuments(fetchKey);

      // console.log('📌 BookingDetailsScreen: Fetching document list (OPTIMIZED)');

      // Validate SapId early and inform user
      if (
        !documentNumber ||
        typeof documentNumber !== 'string' ||
        documentNumber.trim().length < 6
      ) {
        Alert.alert(
          'Missing Booking ID',
          'Your account does not have a valid Booking/SAP ID linked. Some document data may be unavailable. Please contact support.',
          [{text: 'OK'}],
        );
      }

      // console.log('🔍 Using salesOffice for document list:', finalSalesOffice);
      // console.log('🔍 salesOffice source:', salesOfficeFromRoute ? 'route.params' : 'bookingDetails');

      dispatch(
        getSapDocumentList({
          documentNumber: documentNumber,
          salesOffice: finalSalesOffice,
        }),
      )
        .unwrap()
        .then(() => {
          // console.log('✅ Document list fetched successfully');
          setLoadingDocs(false);
          setApiLoadingStates(prev => ({...prev, documents: false}));
        })
        .catch((error: any) => {
          console.error('❌ Document list fetch failed:', error);
          setLoadingDocs(false);
          setApiLoadingStates(prev => ({...prev, documents: false}));
          const sapIdHint = documentNumber ? `\nSapId: ${documentNumber}` : '';
          Alert.alert(
            'SAP Error',
            `Unable to fetch document list from SAP.${sapIdHint}\nPlease try again later or contact support.`,
            [{text: 'OK'}],
          );
        });
    } else if (documentNumber && !finalSalesOffice) {
      // console.log('⏳ Waiting for salesOffice to be available...');
      setLoadingDocs(true);
      setApiLoadingStates(prev => ({...prev, documents: true}));
    } else {
      setLoadingDocs(false);
      setApiLoadingStates(prev => ({...prev, documents: false}));
    }
  }, [documentNumber, finalSalesOffice, dispatch]);

  // Track if we've already fetched payments for this documentNumber + salesOffice combo
  const [fetchedPayments, setFetchedPayments] = useState<string>('');

  // Fetch payment details when component mounts
  useEffect(() => {
    const fetchKey = `${paymentDocumentNumber}_${finalSalesOffice}`;

    // Only fetch if we haven't already fetched for this combination
    if (
      paymentDocumentNumber &&
      finalSalesOffice &&
      fetchKey !== fetchedPayments
    ) {
      setFetchedPayments(fetchKey);
      setApiLoadingStates(prev => ({...prev, payments: true}));

      // console.log('🔍 Fetching payment details (OPTIMIZED with caching):', paymentDocumentNumber);

      // Validate SapId early and inform user
      if (
        !paymentDocumentNumber ||
        typeof paymentDocumentNumber !== 'string' ||
        paymentDocumentNumber.trim().length < 6
      ) {
        Alert.alert(
          'Missing Booking ID',
          'Your account does not have a valid Booking/SAP ID linked. Some payment data may be unavailable. Please contact support.',
          [{text: 'OK'}],
        );
      }

      // console.log('🔍 Using salesOffice for payment details:', finalSalesOffice);
      // console.log('🔍 salesOffice source:', salesOfficeFromRoute ? 'route.params' : 'bookingDetails');

      dispatch(
        getSAPPaymentDetails({
          documentNumber: paymentDocumentNumber,
          salesOffice: finalSalesOffice,
        }),
      )
        .unwrap()
        .then((response: any) => {
          console.log('✅ Payment details fetched successfully:', response);
          // console.log('✅ Payment details.details.payments length:', response?.details?.payments?.length);
          if (response?.details?.payments?.length > 0) {
            // console.log('✅ First payment item:', response.details.payments[0]);
          }
          setApiLoadingStates(prev => ({...prev, payments: false}));
        })
        .catch((error: any) => {
          console.error('❌ Error fetching payment details:', error);
          setApiLoadingStates(prev => ({...prev, payments: false}));
          const sapIdHint = paymentDocumentNumber
            ? `\nSapId: ${paymentDocumentNumber}`
            : '';
          Alert.alert(
            'SAP Error',
            `Unable to fetch payment details from SAP.${sapIdHint}\nPlease try again later or contact support.`,
            [{text: 'OK'}],
          );
        });
    } else {
      setApiLoadingStates(prev => ({...prev, payments: false}));
    }
  }, [paymentDocumentNumber, finalSalesOffice, dispatch]);

  // Track if we've already fetched statement for this documentNumber + salesOffice combo
  const [fetchedStatement, setFetchedStatement] = useState<string>('');

  // Fetch SAP Statement of Account data when component mounts
  useEffect(() => {
    const fetchKey = `${documentNumber}_${finalSalesOffice}`;

    // Only fetch if we haven't already fetched for this combination
    if (documentNumber && finalSalesOffice && fetchKey !== fetchedStatement) {
      setFetchedStatement(fetchKey);
      setApiLoadingStates(prev => ({...prev, statement: true}));

      // console.log('🔍 Fetching SAP statement (OPTIMIZED with caching):', documentNumber);

      // Validate SapId early and inform user
      if (
        !documentNumber ||
        typeof documentNumber !== 'string' ||
        documentNumber.trim().length < 6
      ) {
        Alert.alert(
          'Missing Booking ID',
          'Your account does not have a valid Booking/SAP ID linked. Some statement data may be unavailable. Please contact support.',
          [{text: 'OK'}],
        );
      }

      // console.log('🔍 Using salesOffice for statement:', finalSalesOffice);
      // console.log('🔍 salesOffice source:', salesOfficeFromRoute ? 'route.params' : 'bookingDetails');

      dispatch(
        getSAPStatementOfAccount({
          documentNumber: documentNumber,
          salesOffice: finalSalesOffice,
        }),
      )
        .unwrap()
        .then((response: any) => {
          // console.log('✅ SAP statement data fetched successfully:', response);
          setApiLoadingStates(prev => ({...prev, statement: false}));
        })
        .catch((error: any) => {
          console.error('❌ Error fetching SAP statement data:', error);
          setApiLoadingStates(prev => ({...prev, statement: false}));
          const sapIdHint = documentNumber ? `\nSapId: ${documentNumber}` : '';
          Alert.alert(
            'SAP Error',
            `Unable to fetch statement data from SAP.${sapIdHint}\nPlease try again later or contact support.`,
            [{text: 'OK'}],
          );
        });
    } else {
      setApiLoadingStates(prev => ({...prev, statement: false}));
    }
  }, [documentNumber, finalSalesOffice, dispatch]);

  // 🚀 JSI Initialization and Performance Monitoring
  useEffect(() => {
    const initializeJSI = async () => {
      // console.log('🚀 BookingDetailsScreen: JSI initialization check:', {
      //   isInitialized,
      //   isJSIAvailable,
      //   hasPDFJSI: !!PDFJSI
      //   });

      if (isInitialized) {
        if (isJSIAvailable && PDFJSI) {
          // console.log('🚀 BookingDetailsScreen: JSI initialized successfully - High performance mode enabled!');

          try {
            // Get JSI statistics
            const stats = await PDFJSI.getJSIStats();
            setJsiStats(stats);

            // Set performance mode based on JSI availability
            setJsiPerformanceMode('jsi');

            // console.log('🚀 BookingDetailsScreen: JSI Stats:', {
            //   version: stats?.version,
            //   performanceLevel: stats?.performanceLevel,
            //   directMemoryAccess: stats?.directMemoryAccess,
            //   bridgeOptimized: stats?.bridgeOptimized
            //   });
          } catch (error) {
            console.error(
              '🚀 BookingDetailsScreen: Error getting JSI stats:',
              error,
            );
            setJsiPerformanceMode('bridge');
          }
        } else {
          // console.log('🚀 BookingDetailsScreen: JSI not available - Using bridge mode');
          setJsiPerformanceMode('bridge');
        }

        // Mark JSI initialization as complete (whether JSI is available or not)
        setJsiInitializationComplete(true);
      } else {
        // console.log('🚀 BookingDetailsScreen: JSI still initializing...');
        setJsiPerformanceMode('auto');

        // Set a timeout to ensure initialization completes even if hook fails
        const timeout = setTimeout(() => {
          // console.log('🚀 BookingDetailsScreen: JSI initialization timeout - Using bridge mode');
          setJsiPerformanceMode('bridge');
          setJsiInitializationComplete(true);
        }, 3000); // 3 second timeout

        return () => clearTimeout(timeout);
      }
    };

    initializeJSI();
  }, [isInitialized, isJSIAvailable, PDFJSI]);

  // 🚀 Fallback JSI Detection - Check directly if JSI is available
  useEffect(() => {
    const checkJSIDirectly = async () => {
      if (!isInitialized && PDFJSI) {
        try {
          // console.log('🚀 BookingDetailsScreen: Checking JSI availability directly...');
          const isAvailable = await PDFJSI.checkJSIAvailability();

          if (isAvailable) {
            // console.log('🚀 BookingDetailsScreen: JSI detected directly - Setting to JSI mode');
            setJsiPerformanceMode('jsi');
          } else {
            // console.log('🚀 BookingDetailsScreen: JSI not available directly - Setting to bridge mode');
            setJsiPerformanceMode('bridge');
          }

          // Mark JSI initialization as complete
          setJsiInitializationComplete(true);
        } catch (error) {
          // console.log('🚀 BookingDetailsScreen: JSI check failed - Using bridge mode');
          setJsiPerformanceMode('bridge');
          setJsiInitializationComplete(true);
        }
      }
    };

    // Run after a short delay to allow for hook initialization
    const timer = setTimeout(checkJSIDirectly, 1000);
    return () => clearTimeout(timer);
  }, [PDFJSI]);

  // Ensure JSI initialization completes even if hooks fail
  useEffect(() => {
    const ensureInitialization = () => {
      if (!jsiInitializationComplete) {
        // console.log('🚀 BookingDetailsScreen: Ensuring JSI initialization completes...');
        setJsiPerformanceMode('bridge');
        setJsiInitializationComplete(true);
      }
    };

    // Set a longer timeout as a final fallback
    const fallbackTimer = setTimeout(ensureInitialization, 5000);
    return () => clearTimeout(fallbackTimer);
  }, [jsiInitializationComplete]);

  // Function to format date from YYYYMMDD to DD/MM/YYYY
  const formatSapDate = (dateString: string): string => {
    if (!dateString || dateString.length !== 8) return dateString;
    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);
    return `${day}/${month}/${year}`;
  };

  // Function to enhance applicant data with SAP details
  const enhanceApplicantData = async (applicantDataArray: any[]) => {
    if (!documentNumber || !applicantDataArray.length) {
      setEnhancedApplicants(
        applicantDataArray.map(app => ({
          ...app,
          sales_document: documentNumber,
        })),
      );
      return;
    }

    try {
      // console.log('🔄 Enhancing applicant data with SAP details...');
      // console.log('📊 Original applicant data:', applicantDataArray);

      // Use sapStatementData from Redux if available, otherwise fetch directly
      let statementData;
      if (
        sapStatementData &&
        sapStatementData.salesDocument === documentNumber
      ) {
        // console.log('📋 Using cached SAP statement data from Redux');
        // console.log('📋 Redux sapStatementData structure:', sapStatementData);
        statementData = sapStatementData;
      } else {
        // console.log('📋 Fetching fresh SAP statement data');
        const statementResponse = await getStatementOfAccount(documentNumber);
        statementData = statementResponse.d;
        // console.log('📋 Fresh API statement data structure:', statementData);
      }

      // console.log('📋 Final statement data to use:', statementData);

      const enhanced = [];

      // Process main applicant (first in array) - also fetch main applicant details
      if (applicantDataArray[0]) {
        // console.log('🔄 Processing main applicant...');
        // console.log('🔄 Original main applicant data:', applicantDataArray[0]);
        // console.log('🔄 Available statement data fields:', Object.keys(statementData));
        // console.log('🔄 customerID from statement:', statementData.customerID);
        // console.log('🔄 customerName from statement:', statementData.customerName);

        // Check if we have customerID to fetch details
        if (statementData.customerID && statementData.customerID !== 'N/A') {
          // console.log('🔄 Fetching details for main applicant:', statementData.customerID);

          try {
            // Fetch main applicant details using CustomerDetails API
            const mainCustomerDetails = await getCustomerDetails(
              statementData.customerID,
              statementData.salesOffice,
            );
            const mainSapData = mainCustomerDetails.d;

            // console.log('✅ Main applicant details fetched:', mainSapData);

            const enhancedMainApplicant = {
              ...applicantDataArray[0],
              role: applicantDataArray[0].role || 'Main Applicant',
              sapName: mainSapData.Name,
              sapDob: mainSapData.DateOfBirth,
              sapMobile: mainSapData.Phone,
              sapEmail: mainSapData.Email,
              sapAdhaar: mainSapData.Aadhar,
              sapPan: mainSapData.Pan,
              sapPassport: mainSapData.Passport,
              sales_document: documentNumber,
              customerId: statementData.customerID,
            };

            enhanced.push(enhancedMainApplicant);
            // console.log('✅ Enhanced main applicant:', enhancedMainApplicant);
          } catch (error) {
            console.error('❌ Error fetching main applicant details:', error);
            // Fallback to basic data
            const fallbackMainApplicant = {
              ...applicantDataArray[0],
              sapName: statementData.customerName || statementData.CustomerName,
              role: applicantDataArray[0].role || 'Main Applicant',
              sales_document: documentNumber,
              customerId: statementData.customerID,
            };
            enhanced.push(fallbackMainApplicant);
            // console.log('⚠️ Fallback main applicant:', fallbackMainApplicant);
          }
        } else {
          // console.log('⚠️ No customerID available, using basic data');
          // No customerID available, use basic data
          const basicMainApplicant = {
            ...applicantDataArray[0],
            sapName: statementData.customerName || statementData.CustomerName,
            role: applicantDataArray[0].role || 'Main Applicant',
            sales_document: documentNumber,
            customerId: statementData.customerID,
          };
          enhanced.push(basicMainApplicant);
          // console.log('⚠️ Basic main applicant (no customerID):', basicMainApplicant);
        }
      }

      // Process co-applicants from SAP data
      // console.log('🔍 Checking for co-applicant data...');
      // console.log('🔍 coApplicant1ID:', statementData.coApplicant1ID);
      // console.log('🔍 coApplicant1:', statementData.coApplicant1);
      // console.log('🔍 coApplicant2ID:', statementData.coApplicant2ID);
      // console.log('🔍 coApplicant2:', statementData.coApplicant2);

      const coApplicantIds = [
        {
          id: statementData?.coApplicant1ID,
          name: statementData?.coApplicant1,
          role: 'Co-Applicant 1',
        },
        {
          id: statementData?.coApplicant2ID,
          name: statementData?.coApplicant2,
          role: 'Co-Applicant 2',
        },
        {
          id: statementData?.coApplicant3ID,
          name: statementData?.coApplicant3,
          role: 'Co-Applicant 3',
        },
        {
          id: statementData?.coApplicant4ID,
          name: statementData?.coApplicant4,
          role: 'Co-Applicant 4',
        },
        {
          id: statementData?.coApplicant5ID,
          name: statementData?.coApplicant5,
          role: 'Co-Applicant 5',
        },
        {
          id: statementData?.coApplicant6ID,
          name: statementData?.coApplicant6,
          role: 'Co-Applicant 6',
        },
      ];

      // console.log('🔍 Co-applicant IDs found:', coApplicantIds);
      // console.log('🔍 Co-applicants with valid IDs:', coApplicantIds.filter(ca => ca.id && ca.id.trim() !== ''));

      for (const coApplicant of coApplicantIds) {
        if (coApplicant.id && coApplicant.id.trim() !== '') {
          // console.log(`🔄 Fetching details for co-applicant: ${coApplicant.id} (${coApplicant.name})`);

          try {
            const customerDetails = await getCustomerDetails(
              coApplicant.id,
              statementData.salesOffice,
            );
            const sapData = customerDetails.d;

            // console.log(`✅ Co-applicant details fetched for ${coApplicant.id}:`, sapData);

            // Find matching applicant in original array or create new one
            const originalApplicant =
              applicantDataArray.find(
                (app, index) =>
                  index > 0 &&
                  (app.name === coApplicant.name ||
                    app.role?.toLowerCase().includes('co-applicant')),
              ) || {};

            const enhancedCoApplicant = {
              ...originalApplicant,
              role: coApplicant.role,
              sapName: sapData.Name,
              sapDob: sapData.DateOfBirth,
              sapMobile: sapData.Phone,
              sapEmail: sapData.Email,
              sapAdhaar: sapData.Aadhar,
              sapPan: sapData.Pan,
              sapPassport: sapData.Passport,
              sales_document: documentNumber,
              coApplicantId: coApplicant.id,
            };

            enhanced.push(enhancedCoApplicant);
            // console.log(`✅ Enhanced co-applicant ${coApplicant.role}:`, enhancedCoApplicant);
          } catch (error) {
            console.error(
              `❌ Error fetching details for co-applicant ${coApplicant.id}:`,
              error,
            );
            // Add fallback data
            const originalApplicant =
              applicantDataArray.find(
                (app, index) => index > 0 && app.name === coApplicant.name,
              ) || {};

            const fallbackCoApplicant = {
              ...originalApplicant,
              role: coApplicant.role,
              sapName: coApplicant.name,
              sales_document: documentNumber,
              coApplicantId: coApplicant.id,
            };

            enhanced.push(fallbackCoApplicant);
            // console.log(`⚠️ Fallback co-applicant ${coApplicant.role}:`, fallbackCoApplicant);
          }
        }
      }

      // console.log('🎉 Final enhanced applicants:', enhanced);
      setEnhancedApplicants(enhanced);
    } catch (error) {
      console.error('❌ Error enhancing applicant data:', error);
      setEnhancedApplicants(
        applicantDataArray.map(app => ({
          ...app,
          sales_document: documentNumber,
        })),
      );
    }
  };

  // Effect to enhance applicant data when booking details are available
  useEffect(() => {
    // console.log('🔄 useEffect triggered for applicant data enhancement');
    // console.log('🔄 bookingDetails?.booking_data?.applicants:', bookingDetails?.booking_data?.applicants);
    // console.log('🔄 documentNumber:', documentNumber);
    // console.log('🔄 sapStatementData:', sapStatementData);

    const applicantDataArray = bookingDetails?.booking_data?.applicants || [];
    // console.log('🔄 applicantDataArray:', applicantDataArray);
    // console.log('🔄 applicantDataArray.length:', applicantDataArray.length);

    if (documentNumber && applicantDataArray.length > 0) {
      // console.log('🚀 Triggering applicant data enhancement...');
      enhanceApplicantData(applicantDataArray);
    } else if (applicantDataArray.length > 0) {
      // console.log('⚠️ No documentNumber but have applicants, using basic data');
      // If no documentNumber but we have applicants, just add the document number
      setEnhancedApplicants(
        applicantDataArray.map(app => ({
          ...app,
          sales_document: documentNumber,
        })),
      );
    } else {
      // console.log('⏳ Waiting for booking details or document number...');
      setEnhancedApplicants([]);
    }
  }, [
    bookingDetails?.booking_data?.applicants,
    documentNumber,
    sapStatementData,
  ]);

  useEffect(() => {
    if (!booking_id || !userInfo?.customerData?.matchedUser?.Email) return;

    const params = {
      userEmail: userInfo?.customerData?.matchedUser?.Email,
      bookingId: booking_id,
    };

    // console.log('📌 BookingDetailsScreen: Fetching booking details');

    // Dispatch directly - Salesforce API (not SAP, so no caching needed here)
    dispatch(getBookingListDetails(params))
      .unwrap()
      .then(response => {
        // console.log('✅ Booking details fetched successfully:', response);
      })
      .catch(error => {
        console.error('❌ Error fetching booking data:', error);
      });
  }, []);

  const handleToggle = async (item: any) => {
    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;

    // 🚀 Step 1: Check local file cache first (FASTEST - ~50-100ms)
    if (isCacheReady) {
      try {
        // console.log('📄 Checking file cache for booking document:', {
        //   documentNumber: DocumentNumber,
        //   documentType: DocumentType
        //   });

        const cachedData = await getCachedPDF(DocumentNumber, DocumentType);
        if (cachedData) {
          // console.log('🚀 PDF Cache: Cache HIT! Loading from local storage (~50-100ms)');

          setSelectedDocumentUrl(cachedData);
          setModalVisible(true);
          return;
        } else {
          // console.log('📄 PDF Cache: Cache MISS for booking document:', DocumentNumber, DocumentType);
        }
      } catch (cacheError) {
        console.warn('⚠️ PDF Cache: Error checking cache:', cacheError);
      }
    }

    // 🚀 Step 2: Check if document already has Content field with base64 data (MEDIUM - ~200ms)
    if (item.Content && item.hasContent) {
      // console.log('📄 Using cached Content field for document:', {
      //   documentNumber: DocumentNumber,
      //   documentType: DocumentType,
      //   contentSize: item.contentSize,
      //   estimatedFileSize: item.estimatedFileSize
      //   });

      // 🚀 Cache this data for future use
      if (isCacheReady) {
        try {
          await cachePDF(
            DocumentNumber,
            DocumentType,
            item.FileName || `Document_${DocumentNumber}.pdf`,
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

      setSelectedDocumentUrl(item.Content);
      setModalVisible(true);
      return;
    }

    // If no Content field, fetch document via API with retry mechanism
    setLoadingDocId(DocumentType); // mark which doc is loading
    setLoading(true);
    // console.log('📄 Fetching document via API:', {
    //   documentNumber: DocumentNumber,
    //   documentType: DocumentType
    //   });

    // Create abort controller for this specific document fetch
    const documentAbortController = new AbortController();
    abortControllerRef.current = documentAbortController;

    // Use retry mechanism for document fetch
    // Use salesOffice from route params (PRIMARY) or bookingDetails (FALLBACK) for dynamic SAP instance selection
    const salesOfficeForDoc =
      salesOfficeFromRoute ||
      (bookingDetails?.booking_data as any)?.salesOffice ||
      bookingDetails?.booking_data?.project;
    // console.log('🔍 Using salesOffice for document fetch:', salesOfficeForDoc);
    // console.log('🔍 salesOffice source:', salesOfficeFromRoute ? 'route.params' : 'bookingDetails');

    executeSapApiWithRetry(
      () =>
        dispatch(
          getSapDocument({
            documentNumber: DocumentNumber,
            documentType: DocumentType,
            salesOffice: salesOfficeForDoc,
          }),
        ).unwrap(),
      'Booking Document Fetch',
      true, // isPdfRequest = true
    )
      .then(async res => {
        // Check if request was aborted
        if (documentAbortController.signal.aborted) {
          // console.log('📌 Booking document fetch was aborted, ignoring result');
          return;
        }

        // 🚀 Cache the fetched PDF data for future use (SLOWEST - ~19 seconds, but cached for next time)
        if (isCacheReady && res.pdfBase64 && !res.isFallback) {
          try {
            await cachePDF(
              DocumentNumber,
              DocumentType,
              res.fileName || `Document_${DocumentNumber}.pdf`,
              res.pdfBase64,
            );
            // console.log('📄 PDF Cache: Successfully cached API-fetched booking document for future use');
          } catch (cacheError) {
            console.warn(
              '⚠️ PDF Cache: Failed to cache API-fetched booking document:',
              cacheError,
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
      .catch(err => {
        // Check if request was aborted
        if (documentAbortController.signal.aborted) {
          // console.log('📌 Booking document fetch was aborted, ignoring error');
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
          }
        }

        Alert.alert('Error', errorMessage);
      });
  };
  const navigation = useNavigation();

  // Payment PDF handlers (updated to match DocumentDetailsScreen approach)
  const handleViewButton = async (
    receiptNo: string,
    documentType: string = 'REC',
  ) => {
    try {
      // console.log('🔍 Opening PDF for receipt:', receiptNo, 'type:', documentType);

      // 🚀 Step 1: Check local file cache first (FASTEST - ~50-100ms)
      if (isCacheReady) {
        try {
          // console.log('📄 Checking file cache for payment receipt:', {
          //   receiptNo,
          //   documentType
          //   });

          const cachedData = await getCachedPDF(receiptNo, documentType);
          if (cachedData) {
            // console.log('🚀 PDF Cache: Cache HIT! Loading from local storage (~50-100ms)');

            setPaymentDocumentUrl(cachedData);
            setPaymentModalVisible(true);
            return;
          } else {
            // console.log('📄 PDF Cache: Cache MISS for payment receipt:', receiptNo, documentType);
          }
        } catch (cacheError) {
          console.warn('⚠️ PDF Cache: Error checking cache:', cacheError);
        }
      }

      // Show loading state
      setPaymentPdfLoading(true);
      setPaymentModalVisible(true);

      // Get the booking ID - use SalesDocument from SAP payment details or fallback to booking_id
      const bookingIdToUse =
        sapPaymentDetails?.details?.payments?.[0]?.sales_document ||
        bookingDetails?.booking_data?.booking_id ||
        booking_id ||
        '';

      // console.log('🔍 Using booking ID for PDF fetch:', bookingIdToUse);

      // Fetch PDF from new SAP BookingDocuments API
      // Use salesOffice from route params (PRIMARY) or bookingDetails (FALLBACK) for dynamic SAP instance selection
      const salesOfficeForPDF =
        salesOfficeFromRoute ||
        (bookingDetails?.booking_data as any)?.salesOffice ||
        bookingDetails?.booking_data?.project;
      // console.log('🔍 Using salesOffice for payment PDF:', salesOfficeForPDF);
      // console.log('🔍 salesOffice source:', salesOfficeFromRoute ? 'route.params' : 'bookingDetails');

      const base64Content = await dispatch(
        fetchPaymentPDF({
          receiptNo: receiptNo,
          documentType: documentType,
          bookingId: bookingIdToUse,
          salesOffice: salesOfficeForPDF,
        }),
      ).unwrap();

      // console.log('✅ Payment PDF fetched successfully, base64 length:', base64Content.length);

      // Validate base64 content
      if (!base64Content || base64Content.length === 0) {
        throw new Error('PDF document is empty or not available');
      }

      // 🚀 Cache the PDF data for future use
      if (isCacheReady) {
        try {
          await cachePDF(
            receiptNo,
            documentType,
            `Payment_${receiptNo}.pdf`,
            base64Content,
          );
          // console.log('📄 PDF Cache: Successfully cached payment PDF for future use');
        } catch (cacheError) {
          console.warn(
            '⚠️ PDF Cache: Failed to cache payment PDF:',
            cacheError,
          );
        }
      }

      setPaymentDocumentUrl(base64Content);
      setPaymentPdfLoading(false);
    } catch (error: any) {
      console.error('❌ Error fetching payment PDF:', error);

      // Hide loading state
      setPaymentPdfLoading(false);
      setPaymentModalVisible(false);

      // Show user-friendly error message
      Alert.alert(
        'PDF Error',
        error.message ||
          'Failed to load payment PDF document. Please try again.',
        [{text: 'OK'}],
      );
    }
  };

  // Permission handling functions
  const checkStoragePermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 30) {
          // console.log('✅ Android 11+ detected, no storage permission needed');
          try {
            const testPath = `/storage/emulated/0/Download/test_${Date.now()}.txt`;
            await ReactNativeBlobUtil.fs.writeFile(testPath, 'test', 'utf8');
            await ReactNativeBlobUtil.fs.unlink(testPath);
            // console.log('✅ Public Downloads folder accessible');
            return true;
          } catch (error) {
            // console.log('❌ Public Downloads folder not accessible:', error);
            return false;
          }
        }

        const granted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        );
        // console.log('🔍 Android storage permission check:', granted);
        return granted;
      } else {
        try {
          const testPath = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/test.txt`;
          await ReactNativeBlobUtil.fs.writeFile(testPath, 'test', 'utf8');
          await ReactNativeBlobUtil.fs.unlink(testPath);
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

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission Required',
            message:
              'This app needs access to your device storage to download invoice PDF files.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'Grant Permission',
          },
        );

        const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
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
        setPermissionChecked(true);
        return true;
      }

      const granted = await requestStoragePermission();
      setHasStoragePermission(granted);
      setPermissionChecked(true);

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
      setPermissionChecked(true);
      return false;
    }
  };

  const handleDownloadButton = async (
    receiptNo: string,
    documentType: string = 'REC',
  ) => {
    try {
      // console.log('📥 Starting download for receipt:', receiptNo, 'type:', documentType);

      setDownloadLoading(prev => ({...prev, [receiptNo]: true}));

      const hasPermission = await ensureStoragePermission();
      if (!hasPermission) {
        // console.log('❌ Storage permission not granted');
        setDownloadLoading(prev => ({...prev, [receiptNo]: false}));
        return;
      }

      // Get the booking ID - use SalesDocument from SAP payment details or fallback to booking_id
      const bookingIdToUse =
        sapPaymentDetails?.details?.payments?.[0]?.sales_document ||
        bookingDetails?.booking_data?.booking_id ||
        booking_id ||
        '';

      // console.log('🔍 Using booking ID for PDF download:', bookingIdToUse);

      // Use salesOffice from route params (PRIMARY) or bookingDetails (FALLBACK) for dynamic SAP instance selection
      const salesOfficeForDownload =
        salesOfficeFromRoute ||
        (bookingDetails?.booking_data as any)?.salesOffice ||
        bookingDetails?.booking_data?.project;
      // console.log('🔍 Using salesOffice for payment PDF download:', salesOfficeForDownload);
      // console.log('🔍 salesOffice source:', salesOfficeFromRoute ? 'route.params' : 'bookingDetails');

      const base64Content = await dispatch(
        fetchPaymentPDF({
          receiptNo: receiptNo,
          documentType: documentType,
          bookingId: bookingIdToUse,
          salesOffice: salesOfficeForDownload,
        }),
      ).unwrap();

      // console.log('✅ Payment PDF fetched for download, base64 length:', base64Content.length);

      // Validate base64 content
      if (!base64Content || base64Content.length === 0) {
        throw new Error('PDF document is empty or not available');
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `Payment_${receiptNo}_${timestamp}.pdf`;

      let downloadPath: string;
      if (Platform.OS === 'android') {
        downloadPath = `/storage/emulated/0/Download/${fileName}`;
      } else {
        downloadPath = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${fileName}`;
      }

      // console.log('📁 Saving PDF to:', downloadPath);

      await ReactNativeBlobUtil.fs.writeFile(
        downloadPath,
        base64Content,
        'base64',
      );
      // console.log('✅ PDF downloaded successfully to:', downloadPath);

      setDownloadLoading(prev => ({...prev, [receiptNo]: false}));

      // Show glassmorphism success modal
      setDownloadModalData({
        fileName: fileName,
        location:
          Platform.OS === 'android'
            ? 'System Downloads folder'
            : 'Documents folder',
      });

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
      setDownloadSuccessModalVisible(true);
    } catch (error: any) {
      console.error('❌ Error downloading payment PDF:', error);
      setDownloadLoading(prev => ({...prev, [receiptNo]: false}));
      Alert.alert(
        'Download Failed',
        error.message || 'Failed to download payment PDF document.',
      );
    }
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      // Cancel any ongoing API requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        // console.log('🔄 BookingDetailsScreen: Aborted ongoing API requests on unmount');
      }
    };
  }, []);

  const ApplicantCard = ({label, name, data, icon}: any) => {
    const navigation: any = useNavigation();
    const IconComponent = icon;

    return (
      <View style={styles.card}>
        <View>
          <BaseTextBold style={styles.cardLabel}>{label}</BaseTextBold>
          <BaseText style={styles.cardName}>{name}</BaseText>
          <TouchableOpacity
            style={styles.detailsRow}
            onPress={() =>
              navigation.navigate('ApplicantDetailsScreen', {data: data})
            }>
            <BaseTextBold style={styles.detailsLink}>View details</BaseTextBold>
            {colors.currentTheme == 'dark' ? (
              <Imagepath.RightArrWBg />
            ) : (
              <Imagepath.RightArr_D />
            )}
          </TouchableOpacity>
        </View>
        <View style={[styles.iconContainer]}>
          <View style={{width: 60, height: 80}}>
            <IconComponent style={{marginTop: '60%'}} />
          </View>
        </View>
      </View>
    );
  };

  const paymentData =
    bookingDetails?.booking_data?.payment_plan?.payment_list || [];

  const filteredPayments = useMemo(() => {
    // console.log('🔍 filteredPayments useMemo triggered');
    // console.log('🔍 sapPaymentDetails?.details?.payments:', sapPaymentDetails?.details?.payments);
    // console.log('🔍 paymentData:', paymentData);
    // console.log('🔍 searchText:', searchText);

    // Use SAP payment details if available, otherwise fall back to existing payment data
    const paymentDataToUse =
      sapPaymentDetails?.details?.payments || paymentData;
    // console.log('🔍 paymentDataToUse:', paymentDataToUse);
    // console.log('🔍 paymentDataToUse length:', paymentDataToUse?.length);

    // First, deduplicate payments based on receipt_no (primary unique identifier)
    const uniquePaymentsMap = new Map();

    paymentDataToUse.forEach((payment: any) => {
      // Use receipt_no as the unique key (or fallback to other identifiers)
      const uniqueKey = sapPaymentDetails?.details?.payments
        ? payment.receipt_no
        : payment.reciept_no || payment.payment_id;

      // Only add if we haven't seen this receipt_no before
      if (uniqueKey && !uniquePaymentsMap.has(uniqueKey)) {
        uniquePaymentsMap.set(uniqueKey, payment);
      }
    });

    // Convert map back to array
    let filtered = Array.from(uniquePaymentsMap.values());

    // console.log('🔍 Original payments count:', paymentDataToUse?.length);
    // console.log('🔍 Unique payments count:', filtered.length);

    if (searchText.trim() !== '') {
      const lowerSearch = searchText.toLowerCase();
      filtered = filtered.filter(item => {
        // Handle both SAP data structure and existing data structure
        const title = sapPaymentDetails?.details?.payments
          ? item.title?.toLowerCase()
          : item.payment_name?.toLowerCase();
        const receiptNo = sapPaymentDetails?.details?.payments
          ? item.receipt_no?.toLowerCase()
          : item.reciept_no?.toLowerCase();
        const status = sapPaymentDetails?.details?.payments
          ? item.status?.[0]?.toLowerCase()
          : item.payment_status?.toLowerCase();

        return (
          title?.includes(lowerSearch) ||
          receiptNo?.includes(lowerSearch) ||
          status?.includes(lowerSearch)
        );
      });
      // console.log('🔍 after search filter length:', filtered.length);
    }

    // console.log('🔍 final filtered result:', filtered);
    return filtered;
  }, [sapPaymentDetails?.details?.payments, paymentData, searchText]);

  const renderTab = (label: any, index: number) => {
    const isActive = activeTab === label;
    return (
      <TouchableOpacity
        key={`key_${index}`}
        onPress={() => setActiveTab(label)}
        style={styles.tabItem}>
        <BaseTextBold
          style={isActive ? styles.activeTabBaseText : styles.tabBaseText}
          numberOfLines={1}>
          {label}
        </BaseTextBold>
      </TouchableOpacity>
    );
  };

  const renderItem = ({item, index}: {item: any; index: number}) => {
    // console.log('🔍 renderItem called for index:', index);
    // console.log('🔍 renderItem item:', item);

    // Check if we're using SAP data or existing data
    const isSapData = sapPaymentDetails?.details?.payments;
    console.log('🔍 isSapData:', isSapData);

    // Extract data based on structure
    const title = isSapData ? item?.title : item?.payment_name;
    const receiptNo = isSapData ? item?.receipt_no : item?.reciept_no;
    const status = isSapData ? item?.status?.[0] : item?.payment_status;
    const amount = isSapData ? item?.amount : item?.amount;
    const dueDate = isSapData ? item?.due_date : item?.due_date;
    const paymentDate = isSapData ? item?.payment_date : null;
    const daysOverdue = isSapData ? item?.days_overdue : 0;
    const unpaidAmount = isSapData ? item?.unpaid_amount : item?.unpaid_amount;

    // console.log('🔍 extracted data:', {
    //   title,
    //   receiptNo,
    //   status,
    //   amount,
    //   dueDate,
    //   paymentDate,
    //   daysOverdue,
    //   unpaidAmount
    //   });

    return (
      <View style={styles.paymentCard} key={`pay_${index}`}>
        <BaseTextBold
          style={styles.paymentTitle}
          numberOfLines={2}
          ellipsizeMode="tail">
          {title || '-'}
        </BaseTextBold>

        <BaseText style={styles.paymentSub}>
          Receipt No: {receiptNo || '-'}
        </BaseText>

        {/* Status Badge */}
        <View
          style={[
            styles.statusBadge,
            status === 'Paid'
              ? {backgroundColor: GlobalStyles.colors.Primary_Green}
              : status === 'Partially Paid'
              ? {backgroundColor: GlobalStyles.colors.Blue}
              : {backgroundColor: GlobalStyles.colors.Dark_Orange},
          ]}>
          <BaseText style={styles.statusBaseText}>{status || ''}</BaseText>
        </View>

        <BaseText style={styles.alignment}>Amount: {amount || '₹0'}</BaseText>
        <BaseText style={styles.alignment}>Due Date: {dueDate || ''}</BaseText>

        {/* Delayed Days - Only show for SAP data */}
        {isSapData && (
          <BaseText style={styles.alignment}>
            Delayed Days: {daysOverdue || 0}
          </BaseText>
        )}

        {/* Payment Date - Only show for SAP data and when available */}
        {isSapData && paymentDate && paymentDate !== 'N/A' && (
          <BaseText style={styles.alignment}>
            Payment Date: {paymentDate}
          </BaseText>
        )}

        {/* <BaseText style={styles.alignment}>
          Unpaid Amount:  {unpaidAmount || '₹0'}
        </BaseText> */}

        <View style={styles.paymentActions}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              flex: 1,
              marginRight: '60%',
              gap: 15,
            }}>
            <TouchableOpacity
              onPress={() => {
                if (isSapData) {
                  // Use SAP PDF viewing
                  handleViewButton(receiptNo);
                } else {
                  // Use existing PDF viewing
                  setDocumentUri(item.receipt_url);
                  setShowViewer(true);
                }
              }}
              style={styles.actionIconCircle}>
              <Imagepath.EYE_BLUE_SVG />
            </TouchableOpacity>

            {isSapData && (
              <TouchableOpacity
                onPress={() => handleDownloadButton(receiptNo)}
                style={[
                  styles.actionIconCircle,
                  !hasStoragePermission &&
                    permissionChecked &&
                    styles.iconCircleDisabled,
                ]}
                disabled={
                  downloadLoading[receiptNo] ||
                  (!hasStoragePermission && permissionChecked)
                }>
                {downloadLoading[receiptNo] ? (
                  <View style={styles.loadingIcon}>
                    <ActivityIndicator
                      size="small"
                      color={GlobalStyles.colors.White}
                    />
                  </View>
                ) : !hasStoragePermission && permissionChecked ? (
                  <View style={styles.permissionIcon}>
                    <BaseText style={styles.permissionText}>!</BaseText>
                  </View>
                ) : (
                  <Imagepath.DownloadIconWhite />
                )}
              </TouchableOpacity>
            )}

            {/* <TouchableOpacity
            onPress={() =>
              downloadDoc(item?.receipt_url, `${item.payment_name}.pdf`)
            }
            style={styles.iconCircle}>
            <Imagepath.DOWNLOAD_BLUE_SVG />
          </TouchableOpacity> */}
          </View>

          {/* Optional Pay Now button (disabled logic) */}
          {/* 
        <TouchableOpacity
          style={[styles.payNowButton, styles.payNowDisabled]}
          disabled={item.status === 'Paid'}>
          <BaseText
            style={{
              color: item.status === 'Paid' ? '#999' : '#000',
              fontWeight: '500',
              textAlign: 'center',
            }}>
            Pay Now
          </BaseText>
        </TouchableOpacity> 
        */}
        </View>
      </View>
    );
  };

  // Use enhanced applicants data instead of original
  // console.log('Enhanced applicants:', enhancedApplicants);

  // Debug logging for SapDocumentList structure
  // console.log('🔍 SapDocumentList structure:', SapDocumentList);
  // console.log('🔍 SapDocumentList keys:', SapDocumentList ? Object.keys(SapDocumentList) : 'null');
  // console.log('🔍 bookingDetails structure:', bookingDetails);
  // console.log('🔍 bookingDetails.booking_data:', bookingDetails?.booking_data);

  // Try multiple data sources for documents
  const sapDocumentsRaw =
    (SapDocumentList as any)?.bookingDocumentListSet?.BookingDocumentListSet
      ?.BookingDocumentList ||
    (SapDocumentList as any)?.BookingDocumentListSet?.BookingDocumentList ||
    [];

  // Normalize to array: SAP can return a single object or an array
  const sapDocuments = Array.isArray(sapDocumentsRaw)
    ? sapDocumentsRaw
    : sapDocumentsRaw && typeof sapDocumentsRaw === 'object'
    ? [sapDocumentsRaw]
    : [];

  // Check if there are any documents in booking details as fallback
  const fallbackDocuments = bookingDetails?.booking_data?.documents || [];

  // Also check for documents in the route params (from Salesforce)
  const routeDocuments = (route?.params?.item as any)?.documents || [];

  // Use SAP documents if available, otherwise try route documents, then fallback
  const documentsRaw =
    sapDocuments.length > 0
      ? sapDocuments
      : routeDocuments.length > 0
      ? routeDocuments
      : fallbackDocuments;

  // Deduplicate documents based on DocumentType (primary unique identifier)
  const uniqueDocumentsMap = new Map();
  documentsRaw.forEach((doc: any) => {
    const uniqueKey =
      doc?.DocumentType || doc?.documentType || doc?.document_type;

    // Only add if we haven't seen this DocumentType before
    if (uniqueKey && !uniqueDocumentsMap.has(uniqueKey)) {
      uniqueDocumentsMap.set(uniqueKey, doc);
    }
  });

  // Convert map back to array
  const documents = Array.from(uniqueDocumentsMap.values());

  // console.log('🔍 Original documents count:', documentsRaw.length);
  // console.log('🔍 Unique documents count:', documents.length);

  // console.log('🔍 SAP documents raw:', sapDocumentsRaw);
  // console.log('🔍 SAP documents (normalized):', sapDocuments);
  // console.log('🔍 SAP documents length:', sapDocuments.length);
  // console.log('🔍 Route documents:', routeDocuments);
  // console.log('🔍 Route documents length:', routeDocuments.length);
  // console.log('🔍 Fallback documents:', fallbackDocuments);
  // console.log('🔍 Fallback documents length:', fallbackDocuments.length);
  // console.log('🔍 Final documents:', documents);
  // console.log('🔍 Final documents length:', documents.length);

  const formatIndianAmount = (amountStr: string): string => {
    if (!amountStr) return '0';

    // Normalize: strip commas/spaces and parse
    const num = parseFloat(String(amountStr)?.replace(/[,\s]/g, ''));
    if (isNaN(num)) return amountStr;

    // Helper to trim trailing zeros from fixed decimals
    const trimZeros = (val: string) =>
      val.replace(/\.00$/, '').replace(/(\.\d*?)0+$/, '$1');

    // Use compact Indian-style units with two decimals
    if (num >= 1e7) {
      // Crores
      return `${trimZeros((num / 1e7)?.toFixed(2))} Cr`;
    }
    if (num >= 1e5) {
      // Lakhs
      return `${trimZeros((num / 1e5)?.toFixed(2))} L`;
    }
    if (num >= 1e3) {
      // Thousands (optional)
      return `${trimZeros((num / 1e3)?.toFixed(2))} K`;
    }

    // For smaller values, show standard Indian formatting with up to 2 decimals
    return num.toLocaleString('en-IN', {maximumFractionDigits: 2});
  };

  console.log('documenenen--->', SapDocumentList);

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
            salesOffice: SapDocumentList?.salesOffice,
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
        'Download Failed my doc',
        error.message || 'Failed to download document. Please try again.',
        [{text: 'OK'}],
      );
    }
  };
  console.log(
    'sapStatementData.invoiceAmount',
    sapStatementData?.invoiceAmount ?? '0',
  );
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      style={{flex: 1}}>
      <View style={{flex: 1}}>
        <BackButton onPress={() => navigation.goBack()} />
        <DocumentViewerWeb
          modalVisible={showViewer}
          selectedDocumentUrl={documentUri}
          onClose={() => setShowViewer(false)}
        />

        {isInitialLoading ? (
          <ScrollView
            style={styles.container}
            contentContainerStyle={{paddingBottom: 100}}
            showsVerticalScrollIndicator={false}>
            <BookingDetailsShimmer colors={colors} />
          </ScrollView>
        ) : (
          <ScrollView
            style={styles.container}
            contentContainerStyle={{paddingBottom: 100}}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled">
            <BaseTextBold style={styles.projectTitle}>
              {bookingDetails?.booking_data?.project}
            </BaseTextBold>
            <BaseText style={styles.bookingId}>
              Booking ID: {bookingDetails?.booking_data?.booking_id}
            </BaseText>

            {/* Project/Unit Image */}
            {(bookingDetails?.booking_data?.project_image_url ||
              bookingDetails?.booking_data?.unit_image_url) && (
              <View style={styles.projectImageContainer}>
                <SmartImage
                  source={
                    bookingDetails?.booking_data?.project_image_url ||
                    bookingDetails?.booking_data?.unit_image_url ||
                    ''
                  }
                  style={styles.projectImage}
                  showLoader={true}
                  useDataUrl={false}
                  onLoad={() => {
                    // console.log('Project/Unit image loaded successfully')
                  }}
                  onError={error =>
                    console.error('Project/Unit image failed to load:', error)
                  }
                />
              </View>
            )}

            {enhancedApplicants.map((applicant: any, index: number) => (
              <ApplicantCard
                key={index}
                data={applicant}
                label={applicant?.role}
                name={applicant?.sapName || applicant?.name || '-'}
                icon={
                  index % 2 === 0
                    ? Imagepath.BLUE_PERSON_SVG
                    : Imagepath.ORANGE_PERSON_SVG
                }
              />
            ))}
            <View style={styles.infoCard}>
              <View style={styles.tabsContainer}>
                {['Booking Details', 'Documents', 'Payment Plan'].map(
                  renderTab,
                )}
              </View>

              {activeTab === 'Booking Details' && (
                <View style={styles.detailsContainer}>
                  <View style={styles.row}>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Booking Date:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.bookingDate
                          ? formatSapDate(sapStatementData.bookingDate)
                          : booking_details?.booking_date || '-'}
                      </BaseText>
                    </View>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        No. of car parks:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.numberOfCarParking
                          ? sapStatementData.numberOfCarParking
                          : booking_details?.number_of_car_parks || '-'}
                      </BaseText>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Flat/Villa:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.type
                          ? sapStatementData.type
                          : booking_details?.flat_or_villa || '-'}
                      </BaseText>
                    </View>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Property Value (GST Ex.):
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.agreementOfSaleValue
                          ? `₹${Math.round(
                              parseFloat(sapStatementData.agreementOfSaleValue),
                            ).toLocaleString('en-IN')}`
                          : booking_details?.property_value_gst_excluded || '-'}
                      </BaseText>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Tower/Block/Villa:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.salesOfficeDescription
                          ? sapStatementData.salesOfficeDescription
                          : booking_details?.tower_block_villa || '-'}
                      </BaseText>
                    </View>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Other Charges:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.otherCharges
                          ? `₹${Math.round(
                              parseFloat(sapStatementData.otherCharges),
                            ).toLocaleString('en-IN')}`
                          : booking_details?.other_charges_gst_excluded || '-'}
                      </BaseText>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Unit Type:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.unitType
                          ? sapStatementData.unitType
                          : booking_details?.unit_type || '-'}
                      </BaseText>
                    </View>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Maintenance:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.advanceMaintenance
                          ? `₹${Math.round(
                              parseFloat(sapStatementData.advanceMaintenance),
                            ).toLocaleString('en-IN')}`
                          : booking_details?.maintenance || '-'}
                      </BaseText>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Unit Number:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.unitNumber
                          ? sapStatementData.unitNumber
                          : booking_details?.unit_number || '-'}
                      </BaseText>
                    </View>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Corpus Fund:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.corpusFund
                          ? `₹${Math.round(
                              parseFloat(sapStatementData.corpusFund),
                            ).toLocaleString('en-IN')}`
                          : booking_details?.corpus_fund || '-'}
                      </BaseText>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Square Feet:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.area
                          ? `${Math.round(
                              parseFloat(sapStatementData.area),
                            ).toLocaleString('en-IN')} sq ft`
                          : booking_details?.square_feet || '-'}
                      </BaseText>
                    </View>
                    <View style={styles.column}>
                      <BaseTextBold style={styles.label}>
                        Legal & Documentation Charges:
                      </BaseTextBold>
                      <BaseText style={styles.value}>
                        {sapStatementData?.legalCharges
                          ? `₹${Math.round(
                              parseFloat(sapStatementData.legalCharges),
                            ).toLocaleString('en-IN')}`
                          : booking_details?.legal_documnetation_charges || '-'}
                      </BaseText>
                    </View>
                  </View>
                </View>
              )}

              {activeTab === 'Documents' && (
                <View style={styles.detailsContainer}>
                  {!documents ||
                  (Array.isArray(documents) && documents.length === 0) ? (
                    <EmptyList
                      title="No Documents Yet"
                      description="Your documents will appear here once available."
                      SvgIcon={Imagepath.BOOKING_EMPTY_SCREEN}
                      titleFont={14}
                      subTitleFont={12}
                    />
                  ) : (
                    (Array.isArray(documents) ? documents : [documents]).map(
                      (doc: any, index) => {
                        const documentType = doc?.DocumentType;
                        const isMyDocuments = activeTab === 'Documents';
                        const documentId = isMyDocuments
                          ? `${doc.SalesDocument}_${doc.DocumentType}`
                          : `${index}_${doc?.name}`;
                        return (
                          <View key={documentType} style={styles.docRow}>
                            <BaseText style={styles.docTitle}>
                              {doc?.FileName}
                            </BaseText>

                            <View style={styles.docIcons}>
                              {loadingDocId === documentType ? (
                                <ActivityIndicator
                                  size="small"
                                  color={colors.primary}
                                />
                              ) : (
                                <>
                                  {colors.currentTheme === 'light' ? (
                                    <TouchableOpacity
                                      onPress={() => handleToggle(doc)}
                                      style={styles.eyeIcon}>
                                      <Imagepath.EyeFullIcon
                                        width={28}
                                        height={28}
                                      />
                                    </TouchableOpacity>
                                  ) : (
                                    <TouchableOpacity
                                      onPress={() => handleToggle(doc)}
                                      style={styles.eyeIcon}>
                                      <Imagepath.EyeFullIcon
                                        width={28}
                                        height={28}
                                      />
                                    </TouchableOpacity>
                                  )}
                                </>
                              )}
                            </View>
                            <TouchableOpacity
                              onPress={() =>
                                handleDownloadMyDocument(doc, index)
                              }
                              style={[
                                styles.downloadIconButton,
                                !hasStoragePermission &&
                                  permissionCheckedStorage &&
                                  styles.iconButtonDisabled,
                              ]}
                              disabled={
                                downloadLoading[documentId] ||
                                (!hasStoragePermission &&
                                  permissionCheckedStorage)
                              }>
                              {downloadLoading[documentId] ? (
                                <ActivityIndicator
                                  size="small"
                                  color={GlobalStyles.colors.White}
                                />
                              ) : !hasStoragePermission &&
                                permissionCheckedStorage ? (
                                <View style={styles.permissionIconDownload}>
                                  <BaseText
                                    style={styles.permissionTextDownload}>
                                    !
                                  </BaseText>
                                </View>
                              ) : colors.currentTheme === 'light' ? (
                                <Imagepath.DownloadIconWhite
                                  width={20}
                                  height={20}
                                />
                              ) : (
                                <Imagepath.DownloadIconWhite
                                  width={20}
                                  height={20}
                                />
                              )}
                            </TouchableOpacity>
                          </View>
                        );
                      },
                    )
                  )}
                </View>
              )}
              {activeTab === 'Payment Plan' && (
                <View style={styles.detailsContainer}>
                  {/* Top 3 summary boxes */}
                  <View style={styles.summaryRow}>
                    <View
                      style={[
                        styles.summaryBox,
                        {backgroundColor: GlobalStyles.colors.BlueCard},
                      ]}>
                      <BaseTextBold style={styles.summaryAmount}>
                        ₹
                        {sapStatementData?.invoiceAmount
                          ? formatIndianAmount(
                              sapStatementData?.invoiceAmount ?? '0',
                            )
                          : bookingDetails?.booking_data?.payment_plan
                              ?.payment_summary?.total || '0'}
                      </BaseTextBold>
                      <BaseText style={styles.summarySubBaseText}>
                        +GST
                      </BaseText>
                      <BaseText style={styles.summaryLabel}>
                        Total Amount
                      </BaseText>
                    </View>
                    <View
                      style={[
                        styles.summaryBox,
                        {backgroundColor: GlobalStyles.colors.OrangeCard},
                      ]}>
                      <BaseTextBold style={styles.summaryAmount}>
                        ₹
                        {sapStatementData?.totalDue
                          ? formatIndianAmount(
                              sapStatementData?.totalDue ?? '0',
                            )
                          : bookingDetails?.booking_data?.payment_plan
                              ?.payment_summary?.amount_due || '0'}
                      </BaseTextBold>
                      <BaseText style={styles.summarySubBaseText}>
                        +GST
                      </BaseText>
                      <BaseText style={styles.summaryLabel}>
                        Amount Due
                      </BaseText>
                    </View>
                    <View
                      style={[
                        styles.summaryBox,
                        {backgroundColor: GlobalStyles.colors.Primary_Green},
                      ]}>
                      <BaseTextBold style={styles.summaryAmount}>
                        ₹
                        {sapStatementData?.receivedAmount
                          ? formatIndianAmount(
                              sapStatementData?.receivedAmount ?? '0',
                            )
                          : bookingDetails?.booking_data?.payment_plan
                              ?.payment_summary?.amount_paid || '0'}
                      </BaseTextBold>
                      <BaseText style={styles.summarySubBaseText}>
                        +GST
                      </BaseText>
                      <BaseText style={styles.summaryLabel}>
                        Amount Paid
                      </BaseText>
                    </View>
                  </View>

                  {/* Search */}
                  <View style={styles.searchBox}>
                    {colors.currentTheme == 'dark' ? (
                      <Imagepath.Search_D />
                    ) : (
                      <Imagepath.SEARCH_SVG />
                    )}
                    <TextInput
                      placeholder="Search"
                      placeholderTextColor={GlobalStyles.colors.Dark_Grey}
                      style={styles.searchInput}
                      value={searchText}
                      onChangeText={Text => setSearchText(Text)}
                    />
                  </View>

                  {/* Coming Soon */}
                  <View style={styles.comingSoonBanner}>
                    <BaseTextBold style={styles.comingSoonBaseText}>
                      Payment gateway "COMING SOON"
                    </BaseTextBold>
                  </View>

                  <FlatList
                    data={filteredPayments}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => `pay_${index}`}
                    contentContainerStyle={[
                      styles.listContainer,
                      filteredPayments.length === 0 &&
                        styles.emptyListContainer,
                    ]}
                    ListEmptyComponent={
                      <EmptyList
                        title={
                          sapPaymentDetails?.details?.payments
                            ? 'No Payment Details Found'
                            : 'No PaymentPlan Yet'
                        }
                        description={
                          sapPaymentDetails?.details?.payments
                            ? 'No payment details available for the selected filter.'
                            : 'Your payment plan will appear here once available.'
                        }
                        SvgIcon={Imagepath.PaymentInvoice}
                        titleFont={14}
                        subTitleFont={12}
                      />
                    }
                  />
                </View>
              )}
            </View>
          </ScrollView>
        )}
        {/* PDF Viewer with JSI Integration */}
        {modalVisible && (
          <>
            {jsiInitializationComplete ? ( // Less restrictive condition
              <EnhancedPdfModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                documentUrl={selectedDocumentUrl || ''}
                documentName="Booking Document"
                enableJSICaching={true}
                enableJSIPreloading={true}
                jsiPerformanceMode={jsiPerformanceMode}
                onJSIStatsUpdate={setJsiStats}
                onPerformanceMetricsUpdate={() => {}}
              />
            ) : (
              // Fallback to regular PDF viewer if JSI is not initialized yet
              <DocumentViewerPdf
                modalVisible={modalVisible}
                selectedDocumentUrl={selectedDocumentUrl}
                onClose={() => setModalVisible(false)}
              />
            )}
          </>
        )}

        {/* Payment PDF Viewer with JSI Integration */}
        {paymentModalVisible && (
          <>
            {jsiInitializationComplete ? ( // Less restrictive condition
              <EnhancedPdfModal
                visible={paymentModalVisible}
                onClose={() => {
                  setPaymentModalVisible(false);
                  setPaymentPdfLoading(false);
                  setPaymentDocumentUrl(null);
                }}
                documentUrl={paymentDocumentUrl || ''}
                documentName="Payment Receipt"
                enableJSICaching={true}
                enableJSIPreloading={true}
                jsiPerformanceMode={jsiPerformanceMode}
                onJSIStatsUpdate={setJsiStats}
                onPerformanceMetricsUpdate={() => {}}
              />
            ) : (
              // Fallback to regular PDF viewer if JSI is not initialized yet
              <DocumentViewerPdf
                modalVisible={paymentModalVisible}
                selectedDocumentUrl={paymentDocumentUrl}
                onClose={() => {
                  setPaymentModalVisible(false);
                  setPaymentPdfLoading(false);
                  setPaymentDocumentUrl(null);
                }}
                loading={paymentPdfLoading}
              />
            )}
          </>
        )}

        {/* Download Success Modal */}
        <GlassmorphismEffect
          showModal={downloadSuccessModalVisible}
          onPressBackDrop={() => setDownloadSuccessModalVisible(false)}>
          <View style={styles.downloadSuccessIconContainer}>
            <FastImage
              source={require('../assets/verified_mail.gif')}
              style={styles.downloadSuccessIcon}
            />
          </View>
          <Text style={styles.downloadSuccessTitle}>
            Downloaded Successfully
          </Text>
          <Text style={styles.downloadSuccessText}>
            Your file has been downloaded to your device
          </Text>
          {/* {downloadModalData && (
            <>
              <Text style={styles.downloadSuccessFileName}>
                {downloadModalData.fileName}
              </Text>
            </>
          )} */}
          <TouchableOpacity
            style={styles.downloadSuccessButton}
            onPress={() => setDownloadSuccessModalVisible(false)}>
            <Text style={styles.downloadSuccessButtonText}>Close</Text>
          </TouchableOpacity>
        </GlassmorphismEffect>
      </View>
    </KeyboardAvoidingView>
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
      paddingHorizontal: 16,
      paddingTop: 8,
      marginTop: '10%',
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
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
    backBaseText: {
      fontSize: RFValue(14),
      marginLeft: 6,
      color: GlobalStyles.colors.Black,
    },
    projectTitle: {
      fontSize: RFValue(16),
      marginTop: wp('2'),
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    projectName: {
      fontSize: RFValue(16),
      marginTop: '15%',
      fontWeight: '700',
      color: colors.text1,
      marginBottom: 4,
    },
    bookingId: {
      fontSize: RFValue(12),
      marginBottom: 20,
      marginTop: Platform.OS === 'ios' ? 5 : -5,
      color: colors.text1,
    },
    card: {
      backgroundColor: colors.bgcard,
      borderColor: colors.BorderColor,
      borderWidth: 1,
      borderRadius: 16,
      padding: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
      alignItems: 'center',
      elevation: 2,
      shadowColor: GlobalStyles.colors.ShadowColor,
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
    },
    cardLabel: {
      fontSize: RFValue(12),
      // marginBottom: 4,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    cardName: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginBottom: 8,
      marginTop: Platform.OS === 'ios' ? 5 : -wp('1.5'),
    },
    detailsRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    detailsLink: {
      fontSize: RFValue(9),
      color:
        colors.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Dark_Blue,
      marginRight: 8,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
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
    cardIcon: {
      width: 80,
      height: 40,
      resizeMode: 'contain',
    },
    iconContainer: {
      alignItems: 'flex-end',
      justifyContent: 'flex-end',
      marginRight: 20,
    },
    tabsContainer: {
      flexDirection: 'row',
      backgroundColor: colors.bgcard,
      alignSelf: 'center',
      justifyContent: 'space-evenly',
      overflow: 'hidden',
      marginBottom: 16,
      borderRadius: 8,
    },
    tabItem: {
      flex: 1,
      paddingTop: 12,
      paddingBottom: 18,
      alignItems: 'center',
      borderBottomWidth: 0,
      // position: 'relative',
      paddingHorizontal: 4,
      justifyContent: 'center',
    },
    tabBaseText: {
      fontSize: RFValue(11),
      color: colors.text3,
      fontWeight: '500',
      textAlign: 'center',
      lineHeight: RFValue(14),
    },
    activeTabBaseText: {
      color: colors.text5,
      fontWeight: '700',
      fontSize: RFValue(11),
      lineHeight: RFValue(14),
      borderBottomWidth: 2,
      borderBottomColor: colors.text5,
      paddingBottom: 10,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    docRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 18,
      borderBottomWidth: 0.7,
      borderBottomColor: GlobalStyles.colors.GrayShadow1,
    },
    docTitle: {
      fontSize: RFValue(12),
      color: colors.text1,
      fontWeight: '400',
      flex: 1,
    },
    docIcons: {
      flexDirection: 'row',
      alignItems: 'center',
      width: 86,
      justifyContent: 'flex-end',
      marginRight: '5%',
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
      gap: 8,
    },
    summaryBox: {
      flex: 1,
      borderRadius: 12,
      paddingHorizontal: 8,
      paddingTop: 12,
      paddingBottom: 8,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 80,
    },
    summaryAmount: {
      fontSize: RFValue(16),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      fontWeight: '700',
    },
    summarySubBaseText: {
      fontSize: RFValue(10),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      marginTop: 2,
    },
    summaryLabel: {
      fontSize: RFValue(10),
      color: GlobalStyles.colors.White,
      marginTop: 4,
      textAlign: 'center',
      fontWeight: '500',
    },
    filterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 0,
      gap: 12,
      minHeight: 50,
    },
    dropdownWrapper: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
    },
    dropdown: {
      backgroundColor: colors.bgcard,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: colors.BorderColor,
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 7,
      alignItems: 'center',
      justifyContent: 'center',
      height: 43,
      width: '100%',
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.BorderColor,
      paddingVertical: 7,
      borderRadius: 30,
      paddingHorizontal: 16,
      width: '100%',
      height: 44,
      justifyContent: 'flex-start',
      marginBottom: 16,
    },
    searchInput: {
      marginLeft: 8,
      flex: 1,
      padding: 0,
      color: colors.text1,
      fontSize: RFValue(14),
      height: 44,
    },
    comingSoonBanner: {
      backgroundColor: GlobalStyles.colors.Yellow,
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      marginBottom: 16,
      marginTop: 8,
    },
    comingSoonBaseText: {
      fontStyle: 'italic',
      fontWeight: 'bold',
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Black,
    },
    paymentCard: {
      backgroundColor: colors.bgcard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.BorderColor,
      elevation: 2,
      shadowColor: GlobalStyles.colors.ShadowColor,
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
    },
    paymentTitle: {
      fontSize: RFValue(16),
      marginBottom: 4,
      color: colors.text1,
    },
    paymentSub: {
      fontSize: RFValue(14),
      color: colors.text1,
      marginBottom: 6,
      top: 5,
      bottom: 10,
    },
    statusBadgePaid: {
      alignSelf: 'flex-start',
      backgroundColor: GlobalStyles.colors.Primary_Green,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginBottom: 6,
      top: 5,
    },
    statusBadgePartial: {
      alignSelf: 'flex-start',
      backgroundColor: GlobalStyles.colors.Blue,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginBottom: 6,
    },
    statusBaseText: {
      fontSize: RFValue(10),
      color: GlobalStyles.colors.White,
      paddingHorizontal: wp('2'),
    },
    paymentActions: {
      flexDirection: 'row',
      marginTop: 16,
      justifyContent: 'flex-start',
      gap: 12,
    },
    actionIconCircle: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      padding: 10,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      height: 40,
      width: 40,
    },
    statusBadge: {
      alignSelf: 'flex-start',
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginBottom: 10,
      marginTop: 10,
    },
    payNowButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      // marginLeft: 'auto',
    },
    detailsContainer: {
      padding: 12,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    column: {
      flex: 1,
      paddingRight: 4,
    },
    label: {
      fontSize: RFValue(12),
      color: colors.text1,
      fontWeight: '500',
    },
    value: {
      fontSize: RFValue(12),
      fontWeight: '400',
      color: colors.text3,
      marginTop: 2,
      fontFamily: 'SF Pro',
    },
    infoCard: {
      backgroundColor: colors.bgcard,
      borderColor: colors.BorderColor,
      borderWidth: 1,
      borderRadius: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
      marginBottom: 16,
      elevation: 2,
      shadowColor: GlobalStyles.colors.ShadowColor,
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
      marginTop: wp('2'),
    },
    alignment: {
      marginTop: 7,
      bottom: 10,
      color: colors.text1,
    },
    listContainer: {
      paddingBottom: 20,
    },
    emptyListContainer: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    projectImageContainer: {
      width: '100%',
      height: 150,
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: 16,
      backgroundColor: GlobalStyles.colors.White,
      elevation: 2,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
    },
    projectImage: {
      width: '100%',
      height: '100%',
    },
    // Invoice styles
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      marginTop: 100,
    },
    loadingText: {
      fontSize: RFValue(16),
      color: colors.text1,
    },
    noDataContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      marginTop: 100,
    },
    noDataText: {
      fontSize: RFValue(16),
      color: colors.text1,
      textAlign: 'center',
    },
    noDataSubText: {
      fontSize: RFValue(12),
      color: colors.text4,
      textAlign: 'center',
      marginTop: 8,
    },
    noInvoicesContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      marginTop: 20,
    },
    noInvoicesText: {
      fontSize: RFValue(16),
      color: colors.text1,
      textAlign: 'center',
    },
    cardTitle: {
      fontSize: RFValue(14),
      marginBottom: Platform.OS === 'ios' ? 10 : 0,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    cardSubTitle: {
      fontSize: RFValue(11),
      color: colors.text1,
      marginBottom: 12,
    },
    line: {
      fontSize: RFValue(12),
      marginBottom: 6,
      color: colors.text1,
    },
    valueStrong: {
      fontWeight: '600',
      color: colors.text4,
    },
    cardTags: {
      flexDirection: 'row',
      marginTop: 10,
      gap: 8,
      flexWrap: 'wrap',
    },
    tagPaid: {
      backgroundColor: '#21B354',
      color: '#fff',
      borderRadius: 20,
      paddingVertical: 4,
      paddingHorizontal: 12,
      fontSize: RFValue(10),
      fontWeight: '600',
    },
    tagApproved: {
      backgroundColor: '#21B354',
      color: '#fff',
      borderRadius: 20,
      paddingVertical: 4,
      paddingHorizontal: 12,
      fontSize: RFValue(10),
      fontWeight: '600',
    },
    actionRow: {
      flexDirection: 'row',
      marginTop: 16,
      alignItems: 'center',
      gap: 12,
    },
    iconCircle: {
      padding: 10,
      borderRadius: 25,
      height: 40,
      width: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.Sky_Blue,
    },
    loadingIcon: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconCircleDisabled: {
      backgroundColor: colors.text4,
      opacity: 0.6,
    },
    permissionIcon: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: GlobalStyles.colors.Primary_Red,
    },
    permissionText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: 'bold',
    },
    statusRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 4,
      paddingHorizontal: 4,
    },
    statusTag: {
      marginHorizontal: 4,
      paddingVertical: 4,
      paddingHorizontal: 8,
      borderRadius: 90,
      fontWeight: '400',
      fontSize: RFValue(12),
      borderWidth: 1,
      textAlign: 'center',
      flex: 1,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statusTagText: {
      fontSize: RFValue(12),
      fontWeight: '500',
      textAlign: 'center',
    },
    paidTag: {
      color: GlobalStyles.colors.Primary_Green,
      borderColor: GlobalStyles.colors.Primary_Green,
      backgroundColor: colors.background,
      textAlign: 'center',
    },
    overdueTag: {
      color: '#F59E0B',
      borderColor: '#F59E0B',
      backgroundColor: colors.background,
    },
    unpaidTag: {
      color: GlobalStyles.colors.Primary_Red,
      borderColor: GlobalStyles.colors.Primary_Red,
      backgroundColor: colors.background,
    },
    selectedPaidStatusTag: {
      backgroundColor: GlobalStyles.colors.Primary_Green,
      borderColor: GlobalStyles.colors.Primary_Green,
    },
    selectedOverdueStatusTag: {
      backgroundColor: GlobalStyles.colors.Primary_Orange,
      borderColor: GlobalStyles.colors.White,
    },
    selectedUnpaidStatusTag: {
      backgroundColor: GlobalStyles.colors.Primary_Red,
      borderColor: GlobalStyles.colors.Primary_Red,
    },
    // Download success modal styles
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
    downloadSuccessFileName: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      marginBottom: RFValue(8),
      marginHorizontal: RFValue(24),
      fontWeight: '600',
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
      paddingVertical: RFValue(12),
      paddingHorizontal: RFValue(30),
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

export default BookingDetailsScreen;
