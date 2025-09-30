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
} from 'react-native';
import Imagepath from '../../Utils/imagepath';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {useNavigation} from '@react-navigation/native';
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
import {useAppDispatch} from '../../screens/SplashScreen';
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
import {pick, keepLocalCopy} from '@react-native-documents/picker';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';

const TABS = ['My Documents', 'Property Documents', 'TDS'];

const DocumentDetailList = ({route}: any) => {
  const [activeTab, setActiveTab] = useState('My Documents');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(
    null,
  );
  const [loading, setLoading] = useState(false); // for PDF fetch
  const [loadingDocs, setLoadingDocs] = useState(true); // for docs list fetch

  // TDS Upload States
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [selectedTDSFile, setSelectedTDSFile] = useState<any>(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceNumberError, setInvoiceNumberError] = useState('');
  const [uploadingTDS, setUploadingTDS] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // TextInput ref for proper focus management
  const invoiceNumberRef = useRef<TextInput>(null);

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
    SapDocumentList?.BookingDocumentListSet?.BookingDocumentList,
  )
    ? SapDocumentList.BookingDocumentListSet.BookingDocumentList
    : SapDocumentList?.BookingDocumentListSet?.BookingDocumentList
    ? [SapDocumentList.BookingDocumentListSet.BookingDocumentList]
    : [];

  const documents = activeTab === 'My Documents' ? sapDocs : propertyDocuments;

  // API calling logic for document list
  useEffect(() => {
    if (documentsData?.item?.SapId) {
      setLoadingDocs(true);
      dispatch(
        getSapDocumentList({documentNumber: documentsData.item.SapId}),
      ).finally(() => setLoadingDocs(false));
    } else {
      setLoadingDocs(false);
    }
  }, [documentsData?.item?.SapId, dispatch]);

  // Monitor TDS upload state changes
  // useEffect(() => {
  //   if (tdsUploadSuccess) {
  //     // Alert.alert('Success', 'TDS document uploaded successfully!');
  //   }
  //   if (tdsUploadError) {
  //     Alert.alert('Error', `Failed to upload TDS document: ${tdsUploadError}`);
  //   }
  // }, [tdsUploadSuccess, tdsUploadError]);

  // Cleanup function to handle TextInput focus on unmount
  useEffect(() => {
    return () => {
      // Ensure TextInput is properly blurred when component unmounts
      if (invoiceNumberRef.current) {
        invoiceNumberRef.current.blur();
      }
    };
  }, []);

  // Check available settings URLs on mount (for debugging)
  useEffect(() => {
    if (Platform.OS === 'ios') {
      // checkAvailableSettingsUrls();
    }
  }, []);

  const handleToggle = (index: number, item: any) => {
    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;

    // Check if document already has Content field with base64 data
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
      });

      setSelectedDocumentUrl(item.Content);
      setModalVisible(true);
      return;
    }

    // If no Content field, fetch document via API
    setLoading(true);
    console.log('📄 Fetching document via API:', {
      documentNumber: DocumentNumber,
      documentType: DocumentType,
    });

    dispatch(
      getSapDocument({
        documentNumber: DocumentNumber,
        documentType: DocumentType,
      }),
    )
      .unwrap()
      .then((res: any) => {
        console.log('📄 Document fetch successful:', {
          documentNumber: res.documentNumber,
          documentType: res.documentType,
          fileName: res.fileName,
          base64Length: res.pdfBase64?.length,
          isFallback: res.isFallback,
        });

        setSelectedDocumentUrl(res.pdfBase64);
        setModalVisible(true);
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
        console.error('Error fetching document:', err);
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

  // TDS Upload Functions
  const validateInvoiceNumber = (number: string) => {
    const digits = number.replace(/\D/g, '');
    if (number.trim() === '') {
      setInvoiceNumberError('');
      return false;
    }
    if (digits.length < 8) {
      setInvoiceNumberError('Invoice number must be at least 8 digits');
      return false;
    }
    setInvoiceNumberError('');
    return true;
  };

  const isInvoiceNumberValid = (number: string) => {
    const digits = number.replace(/\D/g, '');
    return number.trim() !== '' && digits.length >= 8;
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
            {text: 'OK'},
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
          [{text: 'OK', style: 'default'}],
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

    if (!selectedProject) {
      Alert.alert('Error', 'Please select a project first.');
      return;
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

      // Get user email from Redux state
      const userEmail =
        userInfo?.customerData?.matchedUser?.Email || userInfo?.email || '';

      if (!userEmail) {
        Alert.alert('Error', 'User email not found. Please login again.');
        setUploadingTDS(false);
        return;
      }

      console.log('Uploading TDS document:', {
        userEmail,
        projectName: selectedProject.project_name,
        invoiceNumber: invoiceNumber.trim(),
        fileName: selectedTDSFile.name,
        fileSize: selectedTDSFile.size,
        base64Length: fileData.length,
      });

      // Call the API
      const result = await dispatch(
        uploadTDSDocument({
          userEmail,
          projectName: selectedProject.project_name,
          invoiceNumber: invoiceNumber.trim(),
          fileBody: fileData,
        }),
      ).unwrap();

      console.log('TDS upload result:', result);

      Alert.alert(
        'Success',
        `TDS document uploaded successfully for Invoice ${invoiceNumber.trim()}!`,
      );

      // Clear form
      setSelectedTDSFile(null);
      setInvoiceNumber('');
      setInvoiceNumberError('');
      setSelectedProject(null);
    } catch (error: any) {
      console.error('TDS upload error:', error);
      Alert.alert(
        'Error',
        `Failed to upload TDS document: ${error.message || 'Unknown error'}`,
      );
    } finally {
      setUploadingTDS(false);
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
      {/* Fullscreen Loader for PDF fetch */}
      {loading && (
        <View
          style={{
            ...styles.loaderOverlay,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
          }}>
          <ActivityIndicator size="large" color={colors.Primary_Blue} />
        </View>
      )}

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
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.keyboardAvoidingView}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
              <ScrollView
                contentContainerStyle={styles.tdsScrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">
                <View style={styles.tdsContainer}>
                  <BaseTextBold style={styles.tdsTitle}>
                    Upload TDS Document
                  </BaseTextBold>
                  <BaseText style={styles.tdsDescription}>
                    Please select a project and upload your TDS document.
                  </BaseText>
                  {/* Invoice Number Input */}
                  <View style={styles.inputContainer}>
                    <BaseText style={styles.inputLabel}>
                      Invoice Number
                    </BaseText>
                    <TextInput
                      ref={invoiceNumberRef}
                      style={[
                        styles.textInput,
                        invoiceNumberError ? styles.textInputError : null,
                      ]}
                      placeholder="Enter Invoice No (min 8 digits)"
                      value={invoiceNumber}
                      onChangeText={handleInvoiceNumberChange}
                      editable={!uploadingTDS}
                      placeholderTextColor={colors.text2}
                      keyboardType="numeric"
                      maxLength={20}
                      returnKeyType="done"
                      blurOnSubmit={true}
                      onBlur={() => {
                        // Ensure proper cleanup on blur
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
                  {/* Project Selection Dropdown */}
                  <View style={styles.inputContainer}>
                    <BaseText style={styles.inputLabel}>
                      Select Project
                    </BaseText>
                    <DropDown
                      options={projects.map(
                        (project: any) => project.project_name,
                      )}
                      selected={
                        selectedProject?.project_name || 'Choose Project'
                      }
                      onSelect={(projectName: string) => {
                        const project = projects.find(
                          (p: any) => p.project_name === projectName,
                        );
                        setSelectedProject(project);
                      }}
                    />
                  </View>

                  {/* File Selection */}
                  <TouchableOpacity
                    style={[
                      styles.filePickerButton,
                      permissionDenied && styles.filePickerButtonError,
                    ]}
                    onPress={() => {
                      // Ensure TextInput is blurred before opening file picker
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
                    <BaseText style={styles.filePickerText}>
                      {checkingPermissions
                        ? Platform.OS === 'ios'
                          ? 'Requesting Permission...'
                          : 'Checking Permissions...'
                        : permissionDenied
                        ? 'Permission Required - Tap to Retry'
                        : selectedTDSFile
                        ? selectedTDSFile.name
                        : 'Select Document'}
                    </BaseText>
                    {checkingPermissions ? (
                      <ActivityIndicator
                        size="small"
                        color={colors.Primary_Blue}
                      />
                    ) : (
                      <Imagepath.ATTACHMENT_SVG width={20} height={20} />
                    )}
                  </TouchableOpacity>

                  {/* Clear Selection Button */}
                  {/* {selectedTDSFile && (
                    <TouchableOpacity
                      style={styles.clearButton}
                      onPress={() => {
                        setSelectedTDSFile(null);
                        setInvoiceNumber('');
                        setInvoiceNumberError('');
                      }}
                      disabled={uploadingTDS}
                    >
                      <BaseText style={styles.clearButtonText}>Clear Selection</BaseText>
                    </TouchableOpacity>
                  )} */}

                  {/* Upload Button */}
                  <TouchableOpacity
                    style={[
                      styles.uploadButton,
                      (!selectedProject ||
                        !selectedTDSFile ||
                        !isInvoiceNumberValid(invoiceNumber) ||
                        uploadingTDS ||
                        tdsUploadLoading) &&
                        styles.uploadButtonDisabled,
                    ]}
                    onPress={() => {
                      // Add small delay to ensure TextInput focus is properly handled
                      setTimeout(
                        () => {
                          handleTDSUpload();
                        },
                        Platform.OS === 'ios' ? 150 : 0,
                      );
                    }}
                    disabled={
                      !selectedProject ||
                      !selectedTDSFile ||
                      !isInvoiceNumberValid(invoiceNumber) ||
                      uploadingTDS ||
                      tdsUploadLoading
                    }>
                    {uploadingTDS || tdsUploadLoading ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <BaseTextBold style={styles.uploadButtonText}>
                        Upload TDS
                      </BaseTextBold>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          ) : loadingDocs ? (
            renderShimmer()
          ) : Array.isArray(documents) && documents.length > 0 ? (
            documents.map((item, index) => (
              <View key={item.id ?? index} style={styles.row}>
                <BaseText style={styles.itemBaseText} numberOfLines={2}>
                  {item.FileName}
                </BaseText>
                <TouchableOpacity
                  onPress={() => handleToggle(index, item)}
                  style={styles.iconButton}>
                  {colors.currentTheme === 'light' ? (
                    <Imagepath.EYE_P width={28} height={28} />
                  ) : (
                    <Imagepath.EYE_P width={28} height={28} />
                  )}
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <BaseText style={{color: '#000', padding: '32%'}}>
              No documents available
            </BaseText>
          )}
        </View>
      </ScrollView>

      {/* PDF Viewer */}
      <DocumentViewerPdf
        modalVisible={modalVisible}
        selectedDocumentUrl={selectedDocumentUrl}
        onClose={() => setModalVisible(false)}
      />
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
      marginBottom: 3,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    tabRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: GlobalStyles.colors.Primary_Grey,
      width: '92%',
      alignSelf: 'center',
      marginTop: '3%',
    },
    tabItem: {
      paddingVertical: 10,
      paddingHorizontal: 8,
    },

    tabBaseText: {
      fontSize: RFValue(13),
      color: GlobalStyles.colors.Cement_Gray,
      textAlign: 'center',
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
      flexWrap: 'nowrap',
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
    closeButton: {
      alignSelf: 'flex-end',
      padding: RFValue(10),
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
      backgroundColor:
        colors.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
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
      color: colors.currentTheme === 'dark' ? '#fff' : colors.text1,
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
    filePickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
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
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderRadius: 12,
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
      fontSize: RFValue(16),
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
      paddingBottom: 30,
      paddingHorizontal: 20,
    },
  });

export default DocumentDetailList;
