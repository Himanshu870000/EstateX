import React, {useContext, useState, useMemo} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Text,
  Platform,
  Alert,
  PermissionsAndroid,
  ActivityIndicator,
  Linking,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import DropdownModal from '../../ReusableComponents/DropdownModal';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import FilterDropdown from '../../ReusableComponents/FilterDropdown';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {ThemeContext} from '../../theme/ThemeProvider';
import DocumentViewerWeb from '../../ReusableComponents/DocumentViewerWeb';
import DocumentViewerPdf from '../../ReusableComponents/DocumentViewerPdf';
import EnhancedPdfModal from '../../ReusableComponents/EnhancedPdfModal';
import usePDFCache from '../../hooks/usePDFCache';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {getInvoices, fetchInvoicePDF} from '../../redux/Slices/authSlice/thunk';
import {useAppDispatch} from '../SplashScreen';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import VerificationSuccessModal from '../../components/VerificationSuccessModal';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import InvoiceDetailsShimmer from '../../components/Shimmer/InvoiceDetailsShimmer';
import notifee, {AndroidImportance} from '@notifee/react-native';

// 🚀 Enhanced PDF JSI Integration with Release Build Safety
// Test module resolution with detailed logging and fallback handling
let PDFJSI: any = null;
let usePDFJSI: any = null;
let isReleaseBuild = false;

// console.log('🧪 InvoiceDetailsScreen: Testing JSI Module Resolution...');

// Detect release build environment
try {
  isReleaseBuild = !__DEV__ && !(global as any).__DEV__;
  // console.log(`🏗️ InvoiceDetailsScreen: Build Environment: ${isReleaseBuild ? 'RELEASE' : 'DEBUG'}`);
} catch (error) {
  isReleaseBuild = true;
  // console.log('🏗️ InvoiceDetailsScreen: Build Environment: UNKNOWN (assuming RELEASE)');
}

try {
  const pdfModule = require('react-native-pdf');

  // console.log('📦 InvoiceDetailsScreen: PDF Module loaded successfully');
  // console.log('📋 InvoiceDetailsScreen: Available exports:', Object.keys(pdfModule));

  // Test different ways to access JSI modules
  PDFJSI = pdfModule.PDFJSI || pdfModule.default?.PDFJSI;
  usePDFJSI = pdfModule.usePDFJSI || pdfModule.default?.usePDFJSI;

  // console.log(`🔍 InvoiceDetailsScreen: PDFJSI found: ${PDFJSI ? '✅' : '❌'} (type: ${typeof PDFJSI})`);
  // console.log(`🔍 InvoiceDetailsScreen: usePDFJSI found: ${usePDFJSI ? '✅' : '❌'} (type: ${typeof usePDFJSI})`);

  if (PDFJSI) {
    // console.log('🚀 InvoiceDetailsScreen: PDFJSI methods available:', Object.getOwnPropertyNames(PDFJSI));
  }

  if (!PDFJSI || !usePDFJSI) {
    // console.log('📱 InvoiceDetailsScreen: PDFJSI not available in static exports, using fallback');
  } else {
    // console.log('🎉 InvoiceDetailsScreen: PDFJSI modules loaded successfully!');
  }
} catch (error) {
  // console.log('📱 InvoiceDetailsScreen: PDFJSI not available, using fallback - Error:', (error as Error).message);
}

// 🚀 Release Build Safety: Create fallback JSI functions
if (isReleaseBuild && (!PDFJSI || !usePDFJSI)) {
  // console.log('🛡️ InvoiceDetailsScreen: RELEASE BUILD - Creating JSI fallback functions');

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

  // console.log('🛡️ InvoiceDetailsScreen: JSI fallback functions created');
}

// Function to format numbers with Indian comma system
const formatIndianNumber = (num: string | number): string => {
  if (!num || num === '0' || num === 0) return '0';

  const numStr = num.toString().replace(/[^\d.-]/g, '');
  const numValue = parseFloat(numStr);

  if (isNaN(numValue)) return num.toString();

  // Format with Indian number system (lakhs, crores)
  const formatted = numValue.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });

  return formatted;
};

// Function to calculate amount paid (total amount - unpaid amount)
const calculateAmountPaid = (
  totalAmount: string,
  unpaidAmount: string,
): string => {
  const total = parseFloat(totalAmount.replace(/[^\d.-]/g, '')) || 0;
  const unpaid = parseFloat(unpaidAmount.replace(/[^\d.-]/g, '')) || 0;
  const paid = total - unpaid;
  return paid.toString();
};

interface InvoiceCardProps {
  title: string;
  invoiceNo: string;
  receiptNo: string;
  amount: string;
  invoiceDate: string;
  paymentDate: string;
  unpaidAmount: string;
  tdsSubmission?: string;
  daysOverdue: string;
  status: string;
  tdsStatus: string;
  document_url: string;
  invoiceId?: string; // Add InvoiceID field
}

interface RouteParams {
  item: any;
  selectedFilter?: string;
}

const InvoiceDetailsScreen = ({route}: {route: {params: RouteParams}}) => {
  const navigation = useNavigation();
  const [selectedMonth, setSelectedMonth] = useState('All');
  const [selectedDoc, setSelectedDoc] = useState<string | null>('');
  const [showViewer, setShowViewer] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] =
    useState<string>('All');

  // PDF viewer states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(
    null,
  );

  // Download states
  const [downloadLoading, setDownloadLoading] = useState<{
    [key: string]: boolean;
  }>({});
  const [isCustomModalVisible, setIsCustomModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalSubtitle, setModalSubtitle] = useState('');
  const [modalIsSuccess, setModalIsSuccess] = useState(true);
  const [downloadSuccessModalVisible, setDownloadSuccessModalVisible] =
    useState(false);
  const [downloadModalData, setDownloadModalData] = useState({
    fileName: '',
    location: '',
  });

  // Permission states
  const [hasStoragePermission, setHasStoragePermission] =
    useState<boolean>(false);
  const [permissionChecked, setPermissionChecked] = useState<boolean>(false);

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

  const dispatch = useAppDispatch();

  const {selectedFilter} = route.params;
  const {invoices, loading, userInfo} = useSelector(
    (state: RootState) => state.user,
  );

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

  // Extract the correct data structure from the API response
  const item: any = useMemo(() => {
    // console.log('Raw invoices data:', invoices);
    // console.log('Route params item:', route.params.item);
    // console.log('Selected month:', selectedMonth);

    // If we have route params item, try to find matching item from current API response
    if (route.params.item && invoices?.invoices) {
      const currentProjectName = route.params.item.details?.project_name;
      const matchingItem = invoices.invoices.find(
        (inv: any) => inv.details?.project_name === currentProjectName,
      );

      if (matchingItem) {
        // console.log('Found matching item for project:', currentProjectName);
        return matchingItem;
      }
    }

    // Fallback to first invoice from API response
    if (
      invoices?.invoices &&
      Array.isArray(invoices.invoices) &&
      invoices.invoices.length > 0
    ) {
      // console.log('Using first invoice from API:', invoices.invoices[0]);
      return invoices.invoices[0];
    }

    // console.log('No invoices data found');
    return {};
  }, [invoices, route.params.item, selectedMonth]);

  useFocusEffect(
    React.useCallback(() => {
      if (userInfo?.customerData?.matchedUser?.Email) {
        // Determine the filter to send to API
        // If "All" is selected, use "THIS_YEAR" as default API filter (you can adjust this)
        const apiFilter =
          selectedMonth === 'All'
            ? 'THIS_YEAR'
            : selectedMonth.toUpperCase().replace(/\s+/g, '_');

        const params = {
          userEmail: userInfo.customerData.matchedUser.Email,
          filter: apiFilter,
        };
        // console.log('📋 InvoiceDetailsScreen: Fetching invoices (OPTIMIZED):', params);

        dispatch(getInvoices(params))
          .unwrap()
          .then(() => {
            // console.log('✅ InvoiceDetailsScreen: Invoices fetched successfully');
          })
          .catch((error: any) => {
            console.error(
              '❌ InvoiceDetailsScreen: Invoices fetch failed:',
              error,
            );
            Alert.alert(
              'SAP Error',
              `Unable to fetch invoice data from SAP.\nPlease try again later or contact support.`,
              [{text: 'OK'}],
            );
          });
      } else {
        // console.log('⚠️ InvoiceDetailsScreen: No user email available');
      }
    }, [dispatch, selectedMonth, userInfo]),
  );

  // Check permissions on component mount
  React.useEffect(() => {
    const checkPermissionsOnMount = async () => {
      if (!permissionChecked) {
        await ensureStoragePermission();
      }
    };

    checkPermissionsOnMount();
  }, [permissionChecked]);

  // 🚀 JSI Initialization and Performance Monitoring
  React.useEffect(() => {
    const initializeJSI = async () => {
      // console.log('🚀 InvoiceDetailsScreen: JSI initialization check:', {
      //   isInitialized,
      //   isJSIAvailable,
      //   hasPDFJSI: !!PDFJSI
      //   });

      if (isInitialized) {
        if (isJSIAvailable && PDFJSI) {
          // console.log('🚀 InvoiceDetailsScreen: JSI initialized successfully - High performance mode enabled!');

          try {
            // Get JSI statistics
            const stats = await PDFJSI.getJSIStats();
            setJsiStats(stats);

            // Set performance mode based on JSI availability
            setJsiPerformanceMode('jsi');

            // console.log('🚀 InvoiceDetailsScreen: JSI Stats:', {
            //   version: stats?.version,
            //   performanceLevel: stats?.performanceLevel,
            //   directMemoryAccess: stats?.directMemoryAccess,
            //   bridgeOptimized: stats?.bridgeOptimized
            //   });
          } catch (error) {
            console.error(
              '🚀 InvoiceDetailsScreen: Error getting JSI stats:',
              error,
            );
            setJsiPerformanceMode('bridge');
          }
        } else {
          // console.log('🚀 InvoiceDetailsScreen: JSI not available - Using bridge mode');
          setJsiPerformanceMode('bridge');
        }

        // Mark JSI initialization as complete (whether JSI is available or not)
        setJsiInitializationComplete(true);
      } else {
        // console.log('🚀 InvoiceDetailsScreen: JSI still initializing...');
        setJsiPerformanceMode('auto');

        // Set a timeout to ensure initialization completes even if hook fails
        const timeout = setTimeout(() => {
          // console.log('🚀 InvoiceDetailsScreen: JSI initialization timeout - Using bridge mode');
          setJsiPerformanceMode('bridge');
          setJsiInitializationComplete(true);
        }, 3000); // 3 second timeout

        return () => clearTimeout(timeout);
      }
    };

    initializeJSI();
  }, [isInitialized, isJSIAvailable, PDFJSI]);

  // 🚀 Fallback JSI Detection - Check directly if JSI is available
  React.useEffect(() => {
    const checkJSIDirectly = async () => {
      if (!isInitialized && PDFJSI) {
        try {
          // console.log('🚀 InvoiceDetailsScreen: Checking JSI availability directly...');
          const isAvailable = await PDFJSI.checkJSIAvailability();

          if (isAvailable) {
            // console.log('🚀 InvoiceDetailsScreen: JSI detected directly - Setting to JSI mode');
            setJsiPerformanceMode('jsi');
          } else {
            // console.log('🚀 InvoiceDetailsScreen: JSI not available directly - Setting to bridge mode');
            setJsiPerformanceMode('bridge');
          }

          // Mark JSI initialization as complete
          setJsiInitializationComplete(true);
        } catch (error) {
          // console.log('🚀 InvoiceDetailsScreen: JSI check failed - Using bridge mode');
          setJsiPerformanceMode('bridge');
          setJsiInitializationComplete(true);
        }
      }
    };

    // Run after a short delay to allow for hook initialization
    const timer = setTimeout(checkJSIDirectly, 1000);
    return () => clearTimeout(timer);
  }, [PDFJSI]);

  // 🚀 Ensure JSI initialization completes even if hooks fail
  React.useEffect(() => {
    const ensureInitialization = () => {
      if (!jsiInitializationComplete) {
        // console.log('🚀 InvoiceDetailsScreen: Ensuring JSI initialization completes...');
        setJsiPerformanceMode('bridge');
        setJsiInitializationComplete(true);
      }
    };

    // Set a longer timeout as a final fallback
    const fallbackTimer = setTimeout(ensureInitialization, 5000);
    return () => clearTimeout(fallbackTimer);
  }, [jsiInitializationComplete]);

  const filterOptions = [
    'All',
    'This Month',
    'This Year',
    'Last Month',
    'Last Year',
  ];

  // Helper function to parse invoice date
  const parseInvoiceDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;

    try {
      // Handle different date formats
      // Format: DD-MM-YYYY or DD/MM/YYYY or YYYY-MM-DD
      const parts = dateStr.split(/[-/]/);

      if (parts.length === 3) {
        // Check if format is DD-MM-YYYY or DD/MM/YYYY
        if (parts[0].length <= 2) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
          const year = parseInt(parts[2], 10);
          return new Date(year, month, day);
        }
        // Format is YYYY-MM-DD
        else {
          return new Date(dateStr);
        }
      }

      // Fallback: try to parse directly
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? null : date;
    } catch (error) {
      console.error('Error parsing invoice date:', dateStr, error);
      return null;
    }
  };

  // Helper function to check if date is in range
  const isInvoiceDateInRange = (
    invoiceDate: string,
    filterType: string,
  ): boolean => {
    // If "All" is selected, show all invoices
    if (filterType === 'All') {
      return true;
    }

    const date = parseInvoiceDate(invoiceDate);
    if (!date) return true; // Include invoices with invalid dates

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    switch (filterType.toUpperCase().replace(/\s+/g, '_')) {
      case 'THIS_MONTH':
        return (
          date.getFullYear() === currentYear && date.getMonth() === currentMonth
        );

      case 'THIS_YEAR':
        return date.getFullYear() === currentYear;

      case 'LAST_MONTH':
        const lastMonth = new Date(currentYear, currentMonth - 1);
        return (
          date.getFullYear() === lastMonth.getFullYear() &&
          date.getMonth() === lastMonth.getMonth()
        );

      case 'LAST_YEAR':
        return date.getFullYear() === currentYear - 1;

      default:
        return true;
    }
  };

  // Filter invoices based on selected status, date range, and remove duplicates
  const filteredInvoices = useMemo(() => {
    console.log('🔍 InvoiceDetailsScreen: Filtering invoices...');
    console.log('📊 Item details:', item?.details);
    console.log('📋 Item invoices:', item?.details?.invoices);
    console.log('🏷️ Selected status filter:', selectedStatusFilter);

    if (!item?.details?.invoices) return [];

    // First, deduplicate invoices based on invoice_no (primary unique identifier)
    const uniqueInvoicesMap = new Map();

    // Track counts to log duplicates and their frequency
    const invoiceCountMap: {[key: string]: number} = {};

    item.details.invoices.forEach((invoice: any, idx: number) => {
      // Use invoice_no as the unique key (or fallback to other identifiers)
      const uniqueKey =
        invoice.invoice_no ||
        invoice.InvoiceNo ||
        invoice.invoice_id ||
        invoice.InvoiceID;

      if (uniqueKey) {
        invoiceCountMap[uniqueKey] = (invoiceCountMap[uniqueKey] || 0) + 1;
      }

      // Only add if we haven't seen this invoice_no before; otherwise log duplicate occurrence
      if (uniqueKey && !uniqueInvoicesMap.has(uniqueKey)) {
        uniqueInvoicesMap.set(uniqueKey, invoice);
      } else if (uniqueKey) {
        console.log(
          `🔁 Duplicate invoice detected (skipped) → key: ${uniqueKey}, sourceIndex: ${idx}`
        );
      }
    });

    // After counting, log a compact summary of duplicates with their counts
    const duplicateSummary = Object.entries(invoiceCountMap)
      .filter(([, count]) => (count as number) > 1)
      .map(([key, count]) => `${key}: ${count}`);
    if (duplicateSummary.length > 0) {
      console.log(
        `📑 Invoice duplicate summary (by invoice number): ${duplicateSummary.join(', ')}`
      );
    }

    // Convert map back to array
    let uniqueInvoices = Array.from(uniqueInvoicesMap.values());

    // console.log('Original invoices count:', item.details.invoices.length);
    // console.log('Unique invoices count:', uniqueInvoices.length);

    // Filter by date range based on selected month filter
    uniqueInvoices = uniqueInvoices.filter((invoice: any) => {
      return isInvoiceDateInRange(invoice.invoice_date, selectedMonth);
    });

    // Then filter by status with improved logic
    if (selectedStatusFilter === 'All') {
      console.log('✅ Returning all invoices (no status filter)');
      return uniqueInvoices;
    }

    const filteredByStatus = uniqueInvoices.filter((invoice: any) => {
      const status = invoice.status?.[0] || '';
      const statusLower = status.toLowerCase();
      const filterLower = selectedStatusFilter.toLowerCase();

      console.log(
        `🔍 Checking invoice ${invoice.invoice_no}: status="${status}" vs filter="${selectedStatusFilter}"`,
      );

      // Handle different status mappings
      let matches = false;

      if (filterLower === 'paid') {
        matches = statusLower === 'paid';
      } else if (filterLower === 'unpaid') {
        matches = statusLower === 'unpaid' || statusLower === 'partially paid';
      } else if (filterLower === 'overdue') {
        matches = statusLower === 'overdue';
      }

      console.log(
        `✅ Invoice ${invoice.invoice_no} matches filter: ${matches}`,
      );
      return matches;
    });

    console.log(`📊 Filtered invoices count: ${filteredByStatus.length}`);
    return filteredByStatus;
  }, [item?.details?.invoices, selectedStatusFilter, selectedMonth]);

  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const handleViewButton = async (
    invoiceId: string,
    documentType: string = 'INV',
  ) => {
    try {
      // Extract the original invoiceNo from the unique invoiceId (format: "invoiceNo-index")
      const parts = invoiceId.split('-');
      const originalInvoiceNo =
        parts.length > 1 ? parts.slice(0, -1).join('-') : invoiceId;

      // Validate input parameters
      if (!originalInvoiceNo || originalInvoiceNo.trim() === '') {
        Alert.alert('Error', 'Invoice ID is required');
        return;
      }

      // console.log('🔍 Opening PDF for InvoiceID:', invoiceId, 'original:', originalInvoiceNo, 'type:', documentType);

      // 🚀 Step 1: Check local file cache first (FASTEST - ~50-100ms)
      if (isCacheReady) {
        try {
          // console.log('📄 Checking file cache for invoice:', {
          //   invoiceId,
          //   originalInvoiceNo,
          //   documentType
          //   });

          const cachedData = await getCachedPDF(
            originalInvoiceNo,
            documentType,
          );
          if (cachedData) {
            // console.log('🚀 PDF Cache: Cache HIT! Loading from local storage (~50-100ms)');

            setSelectedDocumentUrl(cachedData);
            setModalVisible(true);
            return;
          } else {
            // console.log('📄 PDF Cache: Cache MISS for invoice:', originalInvoiceNo, documentType);
          }
        } catch (cacheError) {
          console.warn('⚠️ PDF Cache: Error checking cache:', cacheError);
        }
      }

      try {
        // Try to fetch PDF from SAP API using original invoice number
        const base64Content = await dispatch(
          fetchInvoicePDF({
            documentNumber: originalInvoiceNo,
            documentType: documentType,
            salesOffice:
              item?.UpdatedInvoice?.[0]?.salesOffice ||
              item?.details?.salesOffice,
          }),
        ).unwrap();

        // console.log('✅ PDF fetched successfully, base64 length:', base64Content.length);

        // Validate base64 content
        if (!base64Content || base64Content.length === 0) {
          throw new Error('PDF document is empty or not available');
        }

        // 🚀 Cache the PDF data for future use
        if (isCacheReady) {
          try {
            await cachePDF(
              originalInvoiceNo,
              documentType,
              `Invoice_${originalInvoiceNo}.pdf`,
              base64Content,
            );
            // console.log('📄 PDF Cache: Successfully cached invoice PDF for future use');
          } catch (cacheError) {
            console.warn(
              '⚠️ PDF Cache: Failed to cache invoice PDF:',
              cacheError,
            );
          }
        }

        setSelectedDocumentUrl(base64Content);
        setModalVisible(true);
      } catch (fetchError: any) {
        console.error('❌ Error fetching PDF from API:', fetchError);
        throw fetchError;
      }
    } catch (error: any) {
      console.error('❌ Error in handleViewButton:', error);

      // Show user-friendly error message
      Alert.alert(
        'PDF Error',
        error.message || 'Failed to load PDF document. Please try again.',
        [{text: 'OK'}],
      );
    }
  };

  // Permission handling functions
  const checkStoragePermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        // For Android API level 30+ (Android 11+), we don't need storage permission for Downloads folder
        if (Platform.Version >= 30) {
          // console.log('✅ Android 11+ detected, no storage permission needed');
          // Test if we can write to the public Downloads folder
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

        // For older Android versions, check WRITE_EXTERNAL_STORAGE permission
        const granted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        );
        // console.log('🔍 Android storage permission check:', granted);
        return granted;
      } else {
        // For iOS, check if we can access Documents directory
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
        // For Android API level 30+ (Android 11+), we don't need storage permission
        if (Platform.Version >= 30) {
          // console.log('✅ Android 11+ detected, no permission request needed');
          return true;
        }

        // For older Android versions, request WRITE_EXTERNAL_STORAGE permission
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
        // For iOS, we need to guide users to enable file sharing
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
      // First check if we already have permission
      const hasPermission = await checkStoragePermission();
      if (hasPermission) {
        setHasStoragePermission(true);
        setPermissionChecked(true);
        return true;
      }

      // If no permission, request it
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
    invoiceId: string,
    documentType: string = 'INV',
  ) => {
    // Extract the original invoiceNo from the unique invoiceId (format: "invoiceNo-index")
    // Split by '-' and take all parts except the last one (which is the index)
    const parts = invoiceId.split('-');
    const originalInvoiceNo =
      parts.length > 1 ? parts.slice(0, -1).join('-') : invoiceId;

    // Use the unique invoiceId for loading state to prevent conflicts
    const loadingKey = `download_${(invoiceId || '').trim()}_${documentType}`;

    try {
      // Validate input parameters
      if (!originalInvoiceNo || originalInvoiceNo.trim() === '') {
        Alert.alert('Error', 'Invoice ID is required');
        return;
      }

      // console.log('📥 Starting download for InvoiceID:', invoiceId, 'original:', originalInvoiceNo, 'type:', documentType);
      // console.log('🔑 Loading key:', loadingKey);
      // console.log('📊 Current downloadLoading state:', downloadLoading);

      setDownloadLoading(prev => {
        const newState = {...prev, [loadingKey]: true};
        // console.log('🔄 Updated downloadLoading state:', newState);
        return newState;
      });

      // Ensure we have storage permission before proceeding
      const hasPermission = await ensureStoragePermission();
      if (!hasPermission) {
        // console.log('❌ Storage permission not granted');
        setDownloadLoading(prev => ({...prev, [loadingKey]: false}));
        return;
      }

      // Fetch PDF from SAP API using original invoice number
      const base64Content = await dispatch(
        fetchInvoicePDF({
          documentNumber: originalInvoiceNo,
          documentType: documentType,
          salesOffice:
            item?.UpdatedInvoice?.[0]?.salesOffice ||
            item?.details?.salesOffice,
        }),
      ).unwrap();

      // console.log('✅ PDF fetched for download, base64 length:', base64Content.length);

      // Validate base64 content
      if (!base64Content || base64Content.length === 0) {
        throw new Error('PDF document is empty or not available');
      }

      // Create filename with timestamp using original invoice number
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `Invoice_${originalInvoiceNo}_${timestamp}.pdf`;

      // Determine download path based on platform
      let downloadPath: string;
      if (Platform.OS === 'android') {
        // Use the system's public Downloads folder
        downloadPath = `/storage/emulated/0/Download/${fileName}`;
      } else {
        downloadPath = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${fileName}`;
      }

      // console.log('📁 Saving PDF to:', downloadPath);

      // Write the file
      await ReactNativeBlobUtil.fs.writeFile(
        downloadPath,
        base64Content,
        'base64',
      );
      // console.log('✅ PDF downloaded successfully to:', downloadPath);

      setDownloadLoading(prev => ({...prev, [loadingKey]: false}));

      // Show glassmorphism modal instead of alert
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
      console.error('❌ Error downloading PDF:', error);
      setDownloadLoading(prev => ({...prev, [loadingKey]: false}));

      // Show user-friendly error message
      Alert.alert(
        'Download Failed',
        error.message || 'Failed to download PDF document. Please try again.',
        [{text: 'OK'}],
      );
    }
  };

  // console.log("filteredInvoices---->", filteredInvoices)

  const InvoiceCard = ({
    title,
    invoiceNo,
    receiptNo,
    amount,
    invoiceDate,
    paymentDate,
    unpaidAmount,
    tdsSubmission,
    daysOverdue,
    status,
    tdsStatus,
    document_url,
    invoiceId,
  }: InvoiceCardProps) => {
    // console.log('📋 InvoiceCard rendered:', {
    //   invoiceId,
    //   invoiceNo,
    //   title,
    //   loadingKey: `download_${invoiceId?.trim()}_INV`,
    //   isCurrentlyLoading: downloadLoading[`download_${invoiceId?.trim()}_INV`]
    //   });

    return (
      <View style={styles.card}>
        <BaseTextBold style={styles.cardTitle}>{title}</BaseTextBold>
        <BaseText style={styles.cardSubTitle}>
          Invoice No.: {invoiceNo}
        </BaseText>

        <BaseText style={styles.line}>
          Invoice Date: <BaseText style={styles.value}>{invoiceDate}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Invoice Amount:{' '}
          <BaseText style={styles.value}>
            ₹{formatIndianNumber(amount)}
          </BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Payment Date: <BaseText style={styles.value}>{paymentDate}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Amount Paid:{' '}
          <BaseText style={styles.value}>
            ₹{formatIndianNumber(calculateAmountPaid(amount, unpaidAmount))}
          </BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Receipt No: <BaseText style={styles.value}>{receiptNo}</BaseText>
        </BaseText>
        {/* <BaseText style={styles.line}>
          Unpaid Amount:{' '}
          <BaseText style={styles.value}>₹{formatIndianNumber(unpaidAmount)}</BaseText>
        </BaseText> */}
        {/* <BaseText style={styles.line}>
          Days Overdue: <BaseText style={styles.value}>{daysOverdue}</BaseText>
        </BaseText> */}
        {/* <BaseText style={styles.line}>
          TDS Submission:{' '}
          <BaseText style={styles.value}>{tdsSubmission || '-'}</BaseText>
        </BaseText> */}

        <View style={styles.cardTags}>
          <BaseTextBold
            style={
              [
                styles.tagPaid,
                status === 'Unpaid' && {backgroundColor: 'red'},
                status === 'Overdue' && {backgroundColor: '#f59e0b'},
              ] as any
            }>
            {status}
          </BaseTextBold>

          {/* TDS Status with conditional styling */}
          {/* <BaseTextBold
            style={[
              styles.tagApproved,
              tdsStatus === 'TDS Not Submitted' && styles.tagTdsNotSubmitted,
              tdsStatus === 'TDS Submitted' && styles.tagTdsSubmitted,
              tdsStatus === 'TDS Approved' && styles.tagTdsApproved,
            ].filter(Boolean) as any}>
            {tdsStatus}
          </BaseTextBold> */}
        </View>

        <View style={styles.actionRow}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: 100,
              marginRight: 10,
            }}>
            <TouchableOpacity
              onPress={() => handleViewButton(invoiceId || invoiceNo)}
              style={styles.iconCircle}>
              <Imagepath.EyeFullIcon />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                // console.log('🎯 Download button pressed for invoiceId:', invoiceId);
                // console.log('🔑 Loading key:', `download_${invoiceId?.trim()}_INV`);
                // console.log('🔍 Current loading state for key:', downloadLoading[`download_${invoiceId?.trim()}_INV`]);
                if (invoiceId) {
                  handleDownloadButton(invoiceId);
                }
              }}
              style={[
                styles.iconCircle,
                !hasStoragePermission &&
                  permissionChecked &&
                  styles.iconCircleDisabled,
              ]}
              disabled={
                downloadLoading[`download_${invoiceId?.trim()}_INV`] ||
                (!hasStoragePermission && permissionChecked)
              }>
              {downloadLoading[`download_${invoiceId?.trim()}_INV`] ? (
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
          </View>
        </View>
      </View>
    );
  };

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month);
    // console.log('Month filter changed to:', month);
  };

  const handleStatusFilter = (status: string) => {
    setSelectedStatusFilter(status);
  };

  // TDS Action Handler
  const handleTdsAction = (invoiceNo: string, receiptNo: string) => {
    // console.log('🔍 TDS Action triggered for Invoice:', invoiceNo, 'Receipt:', receiptNo);

    Alert.alert(
      'TDS Submission',
      'TDS submission functionality is coming soon. You will be able to upload TDS documents here.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: () => {
            // TODO: Implement TDS submission logic
            // console.log('TDS submission for Invoice:', invoiceNo, 'Receipt:', receiptNo);
          },
        },
      ],
    );
  };

  // console.log('item',item)
  // console.log('item.details?.UpdatedInvoice?.[0]?.SapId',item?.UpdatedInvoice?.[0]?.SapId)
  return (
    <>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {loading ? (
          <InvoiceDetailsShimmer colors={colors} />
        ) : !item?.details ? (
          <View style={styles.noDataContainer}>
            <BaseTextBold style={styles.noDataText}>
              No invoice data available
            </BaseTextBold>
            <BaseText style={styles.noDataSubText}>
              Please check your filter selection or try again later.
            </BaseText>
          </View>
        ) : (
          <>
            {/* Project Info */}
            <BaseTextBold style={styles.projectName}>
              {item.details?.project_name || 'N/A'}
            </BaseTextBold>
            <BaseText style={styles.bookingId}>
              Booking ID: {item?.UpdatedInvoice?.[0]?.SapId || 'N/A'}
            </BaseText>

            {/* Filter + Status Tags */}
            <FilterDropdown
              style={styles.dropdown}
              options={filterOptions}
              selected={selectedMonth}
              onSelect={handleMonthChange}
              isIconRight={true}
            />
            <VerificationSuccessModal
              visible={isCustomModalVisible}
              titleText={modalTitle}
              subtitleText={modalSubtitle}
              isSuccess={modalIsSuccess}
              onClose={() => setIsCustomModalVisible(false)}
            />

            <View style={styles.statusRow}>
              <TouchableOpacity
                style={[
                  styles.statusTag,
                  styles.paidTag,
                  selectedStatusFilter === 'Paid' &&
                    styles.selectedPaidStatusTag,
                ]}
                onPress={() => handleStatusFilter('Paid')}>
                <Text
                  style={[
                    styles.statusTagText,
                    {
                      color:
                        selectedStatusFilter === 'Paid' ? '#FFFFFF' : '#21B354',
                    },
                  ]}>
                  Paid
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusTag,
                  styles.overdueTag,
                  selectedStatusFilter === 'Overdue' &&
                    styles.selectedOverdueStatusTag,
                ]}
                onPress={() => handleStatusFilter('Overdue')}>
                <Text
                  style={[
                    styles.statusTagText,
                    {
                      color:
                        selectedStatusFilter === 'Overdue'
                          ? '#FFFFFF'
                          : '#F59E0B',
                    },
                  ]}>
                  Overdue
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusTag,
                  styles.unpaidTag,
                  selectedStatusFilter === 'Unpaid' &&
                    styles.selectedUnpaidStatusTag,
                ]}
                onPress={() => handleStatusFilter('Unpaid')}>
                <Text
                  style={[
                    styles.statusTagText,
                    {
                      color:
                        selectedStatusFilter === 'Unpaid'
                          ? '#FFFFFF'
                          : '#EF4444',
                    },
                  ]}>
                  Unpaid
                </Text>
              </TouchableOpacity>
            </View>

            <BaseTextBold style={styles.comingSoonBanner}>
              Payment gateway "
              {item.details?.payment_gateway_note || 'COMING SOON'}"
            </BaseTextBold>

            {/* Render Filtered Invoice Cards */}
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice: any, index: number) => {
                // Enhanced TDS Status Logic for SAP API
                const determineTdsStatus = (invoice: any) => {
                  // Check if we have TDS submission data
                  if (invoice.tds_submission) {
                    return 'TDS Submitted';
                  }

                  // Check if we have TDS status in the status array
                  if (invoice.status && Array.isArray(invoice.status)) {
                    const tdsStatus = invoice.status.find((s: string) =>
                      s.toLowerCase().includes('tds'),
                    );
                    if (tdsStatus) {
                      return tdsStatus;
                    }
                  }

                  // Check if we have TDS approval status
                  if (invoice.tds_approval_status) {
                    return invoice.tds_approval_status;
                  }

                  // Default fallback
                  return 'TDS Not Submitted';
                };
                console.log('Invvvocococ--->', invoice);

                const tdsStatus = determineTdsStatus(invoice);
                // Use invoice_no as the base for unique ID since invoice_id may be undefined
                const baseId =
                  invoice.invoice_no ||
                  invoice.InvoiceNo ||
                  invoice.invoice_id ||
                  invoice.InvoiceID ||
                  `invoice-${index}`;
                const uniqueInvoiceId = `${baseId}-${index}`;

                return (
                  <InvoiceCard
                    key={uniqueInvoiceId}
                    title={invoice.title}
                    invoiceNo={invoice.invoice_no}
                    receiptNo={invoice.receipt_no}
                    amount={invoice.amount}
                    invoiceDate={invoice.invoice_date}
                    paymentDate={invoice.payment_date}
                    unpaidAmount={invoice.unpaid_amount}
                    tdsSubmission={invoice.tds_submission}
                    daysOverdue={invoice.days_overdue}
                    status={invoice.status?.[0] || 'N/A'}
                    tdsStatus={tdsStatus}
                    document_url={invoice.document_url}
                    invoiceId={uniqueInvoiceId}
                  />
                );
              })
            ) : (
              <View style={styles.noInvoicesContainer}>
                <BaseText style={styles.noInvoicesText}>
                  No invoices found for the selected filter.
                </BaseText>
              </View>
            )}
          </>
        )}
      </ScrollView>
      <DocumentViewerWeb
        modalVisible={showViewer}
        selectedDocumentUrl={selectedDoc}
        onClose={() => setShowViewer(false)}
      />
      {/* PDF Viewer with JSI Integration */}
      {modalVisible && (
        <>
          {jsiInitializationComplete ? (
            <EnhancedPdfModal
              visible={modalVisible}
              onClose={() => setModalVisible(false)}
              documentUrl={selectedDocumentUrl || ''}
              documentName="Invoice Document"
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

      {/* Download Success Glassmorphism Modal */}
      <GlassmorphismEffect
        showModal={downloadSuccessModalVisible}
        onPressBackDrop={() => setDownloadSuccessModalVisible(false)}>
        {/* Envelope with checkmark icon */}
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
        <TouchableOpacity
          style={styles.downloadSuccessButton}
          onPress={() => setDownloadSuccessModalVisible(false)}>
          <Text style={styles.downloadSuccessButtonText}>Close</Text>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Black
          : GlobalStyles.colors.Light_Grey,
      paddingHorizontal: 16,
      // paddingVertical: -5,
      flex: 1,
    },
    projectName: {
      fontSize: RFValue(16),
      marginTop: '15%',
      fontWeight: '700',
      color: colors.text1,
      marginBottom: 4,
    },
    bookingId: {
      fontSize: RFValue(14),
      color: colors.text4,
      marginBottom: 20,
      fontWeight: '400',
    },
    dropdown: {
      backgroundColor: colors.background,
      borderRadius: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: colors.BorderColor,
      marginBottom: 16,
      height: 48,
      justifyContent: 'center',
    },
    filterBaseText: {
      flex: 1,
      fontSize: RFValue(12),
      color: '#222',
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
    comingSoonBanner: {
      backgroundColor: GlobalStyles.colors.Primary_Yellow,
      // padding: 8,
      borderRadius: 6,
      textAlign: 'center',
      marginTop: 12,
      marginBottom: 20,
      fontSize: RFValue(11),
      fontWeight: '700',
      fontStyle: 'italic',
      paddingVertical: 4,
      color: GlobalStyles.colors.Black,
    },
    card: {
      backgroundColor: colors.bgcard,
      borderWidth: 1,
      borderColor: colors.BorderColor,
      borderRadius: 16,
      padding: 16,
      marginBottom: 24,
      shadowColor: GlobalStyles.colors.Black,
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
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
    value: {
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
    // TDS Status Styles
    tagTdsNotSubmitted: {
      backgroundColor: GlobalStyles.colors.Primary_Red,
      color: '#fff',
    },
    tagTdsSubmitted: {
      backgroundColor: GlobalStyles.colors.Primary_Orange,
      color: '#fff',
    },
    tagTdsApproved: {
      backgroundColor: GlobalStyles.colors.Primary_Green,
      color: '#fff',
    },
    // TDS Action Button
    tdsActionButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      borderRadius: 20,
      paddingVertical: 6,
      paddingHorizontal: 12,
      marginLeft: 8,
    },
    tdsActionText: {
      color: '#fff',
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
    viewTdsButton: {
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Dark_Blue,
      backgroundColor: GlobalStyles.colors.White,
      paddingHorizontal: 16,
      paddingVertical: Platform.OS === 'ios' ? 7 : 10,
      borderRadius: 20,
    },
    viewTdsBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontWeight: '600',
    },
    uploadTdsButton: {
      borderWidth: 1,
      borderColor: '#D8D8D8',
      flexDirection: 'row',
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
    selectedStatusTagText: {
      color: GlobalStyles.colors.White,
    },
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
      marginBottom: RFValue(32),
      marginHorizontal: RFValue(24),
      lineHeight: RFValue(20),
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

export default InvoiceDetailsScreen;
