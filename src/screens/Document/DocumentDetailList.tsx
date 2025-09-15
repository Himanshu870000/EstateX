import React, {useContext, useEffect, useState} from 'react';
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
import { wp } from '../../Utils/Responsive';
import DocumentViewerWeb from '../../ReusableComponents/DocumentViewerWeb';
import { ThemeContext } from '../../theme/ThemeProvider';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../../screens/SplashScreen';
import { getSapDocument, getSapDocumentList, uploadTDSDocument } from '../../redux/Slices/authSlice/thunk';
import DropDown from '../../ReusableComponents/DropDown';
import RNFetchBlob from 'react-native-blob-util';
import DocumentViewerPdf from '../../ReusableComponents/DocumentViewerPdf';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import { pick, keepLocalCopy } from '@react-native-documents/picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const TABS = ["My Documents", "Property Documents", "TDS"];

const DocumentDetailList = ({ route }: any) => {
  const [activeTab, setActiveTab] = useState("My Documents");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false); // for PDF fetch
  const [loadingDocs, setLoadingDocs] = useState(true); // for docs list fetch
  
  // TDS Upload States
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [selectedTDSFile, setSelectedTDSFile] = useState<any>(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceNumberError, setInvoiceNumberError] = useState('');
  const [uploadingTDS, setUploadingTDS] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(false);

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const dispatch = useAppDispatch();
  const { SapDocumentList, userInfo, tdsUploadLoading, tdsUploadError, tdsUploadSuccess } = useSelector((state: any) => state.user);
  const dashboardData = useSelector((state: any) => state.user.dashboardData);
  const projects = dashboardData?.projects_data || [];

  const documentsData = route.params;
  const propertyDocuments =
    documentsData?.item?.documents?.property_documents || [];

  // ✅ Normalize SAP docs
  const sapDocs =
    Array.isArray(SapDocumentList?.BookingDocumentListSet?.BookingDocumentList)
      ? SapDocumentList.BookingDocumentListSet.BookingDocumentList
      : SapDocumentList?.BookingDocumentListSet?.BookingDocumentList
      ? [SapDocumentList.BookingDocumentListSet.BookingDocumentList]
      : [];

  const documents =
    activeTab === "My Documents" ? [...sapDocs] : propertyDocuments;

  useEffect(() => {
    if (documentsData?.item?.SapId) {
      setLoadingDocs(true);
      dispatch(getSapDocumentList({ documentNumber: documentsData.item.SapId }))
        .finally(() => setLoadingDocs(false));
    } else {
      setLoadingDocs(false);
    }
  }, [documentsData?.item?.SapId, dispatch]);

  // Monitor TDS upload state changes
  useEffect(() => {
    if (tdsUploadSuccess) {
      Alert.alert('Success', 'TDS document uploaded successfully!');
    }
    if (tdsUploadError) {
      Alert.alert('Error', `Failed to upload TDS document: ${tdsUploadError}`);
    }
  }, [tdsUploadSuccess, tdsUploadError]);

  const handleToggle = (index: number, item: any) => {
    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;
    const MAX_RETRIES = 3; // Limit retries to prevent infinite loop
   
    const fetchDocument = (retryCount = 0) => {
      setLoading(true);
   
      dispatch(
        getSapDocument({ documentNumber: DocumentNumber, documentType: DocumentType })
      )
        .unwrap()
        .then((res: any) => {
          setSelectedDocumentUrl(res.pdfBase64);
          setModalVisible(true);
          setLoading(false);
        })
        .catch((err: any) => {
          console.error(`Error fetching document (attempt ${retryCount + 1}):`, err);
          
          // Check if we've exceeded max retries
          if (retryCount >= MAX_RETRIES) {
            console.error(`Max retries (${MAX_RETRIES}) exceeded. Stopping retry attempts.`);
            setLoading(false);
            
            // Show error message to user
            Alert.alert('Error', `Unable to load document after ${MAX_RETRIES + 1} attempts. Please try again later.`);
            return;
          }
          
          // Check if it's a content-type error (SAP returning text instead of PDF)
          if (err.message && err.message.includes('content-type: text/plain')) {
            console.error('SAP API returned text/plain instead of PDF. This might be a server-side issue.');
            setLoading(false);
            Alert.alert('Error', 'Document is currently unavailable. The server returned an unexpected response. Please try again later.');
            return;
          }
   
          // Retry after 5 seconds (reduced from 10 seconds)
          console.log(`Retrying in 5 seconds... (attempt ${retryCount + 2}/${MAX_RETRIES + 1})`);
          setTimeout(() => {
            fetchDocument(retryCount + 1);
          }, 5000);
        });
    };
   
    fetchDocument();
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

  // Permission checking function
  const checkAndRequestPermissions = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'ios') {
        // For iOS, we don't need explicit permissions for document picker
        // as it uses the system document picker which handles permissions internally
        return true;
      }

      // For Android, check permissions based on API level
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        // Android 13+ (API 33+) - Use granular media permissions
        const mediaPermissions = [
          PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
          PERMISSIONS.ANDROID.READ_MEDIA_VIDEO,
          PERMISSIONS.ANDROID.READ_MEDIA_AUDIO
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
                  [{ text: 'OK' }]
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
                  { text: 'Open Settings', onPress: () => {
                    // You can use Linking.openSettings() here if needed
                    console.log('User should open settings');
                  }}
                ]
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
                [{ text: 'OK' }]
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
                { text: 'Open Settings', onPress: () => {
                  // You can use Linking.openSettings() here if needed
                  console.log('User should open settings');
                }}
              ]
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
      
      // Check and request permissions first
      const hasPermission = await checkAndRequestPermissions();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'File access permission is required to select documents.');
        setCheckingPermissions(false);
        return;
      }
      
      setCheckingPermissions(false);

      // Use the new @react-native-documents/picker
      const results = await pick({
        type: ['application/pdf', 'image/*'], // Allow PDF and images
        allowMultiSelection: false,
      });

      if (results && results.length > 0) {
        const file = results[0];
        
        // Keep a local copy using the new keepLocalCopy method
        try {
          const [localCopy] = await keepLocalCopy({
            files: [
              {
                uri: file.uri,
                fileName: file.name || 'Document.pdf',
              },
            ],
            destination: 'documentDirectory',
          });

          // Check if the local copy was successful
          if (localCopy.status === 'success') {
            // Convert file to base64 using RNFetchBlob
            const base64Data = await RNFetchBlob.fs.readFile(localCopy.localUri, 'base64');
            console.log('base64Data', base64Data);
            setSelectedTDSFile({
              name: file.name || 'Document.pdf',
              uri: localCopy.localUri, // Use the local copy URI
              type: file.type || 'application/pdf',
              size: file.size || 0,
              base64Data: base64Data,
            });
            
            Alert.alert('Success', `File selected: ${file.name || 'Document.pdf'}`);
          } else {
            // Handle error case
            console.error('Error creating local copy:', localCopy.copyError);
            Alert.alert('Error', `Failed to process file: ${localCopy.copyError}`);
          }
        } catch (fileError) {
          console.error('Error processing file:', fileError);
          Alert.alert('Error', 'Selected file could not be processed. Please try again.');
        }
      } else {
        console.log('User dismissed picker');
      }
    } catch (error: any) {
      console.error('File picker error:', error);
      setCheckingPermissions(false);
      
      // Handle specific error cases
      if (error.code === 'DOCUMENT_PICKER_CANCELED') {
        console.log('User canceled file picker');
        return;
      }
      
      Alert.alert('Error', `Failed to pick file: ${error.message || 'Unknown error'}`);
    }
  };

  const handleTDSUpload = async () => {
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
      const userEmail = userInfo?.customerData?.matchedUser?.Email || userInfo?.email || '';
      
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
        base64Length: fileData.length
      });

      // Call the API
      const result = await dispatch(uploadTDSDocument({
        userEmail,
        projectName: selectedProject.project_name,
        invoiceNumber: invoiceNumber.trim(),
        fileBody: fileData,
      })).unwrap();

      console.log('TDS upload result:', result);
      
      Alert.alert('Success', `TDS document uploaded successfully for Invoice ${invoiceNumber.trim()}!`);
      
      // Clear form
      setSelectedTDSFile(null);
      setInvoiceNumber('');
      setInvoiceNumberError('');
      setSelectedProject(null);
      
    } catch (error: any) {
      console.error('TDS upload error:', error);
      Alert.alert('Error', `Failed to upload TDS document: ${error.message || 'Unknown error'}`);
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
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.3)",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <ActivityIndicator size="large" color={colors.Primary_Blue} />
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={{ width: wp("100") }}
      >
        <BackButton onPress={() => navigation.goBack()} />
        <BaseTextBold style={styles.headerTitle}>
          {documentsData?.item?.project_name}
        </BaseTextBold>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => {
                setActiveTab(tab);
                setOpenIndex(null);
              }}
              style={styles.tabItem}
            >
              <BaseTextBold
                style={StyleSheet.flatten([
                  styles.tabBaseText,
                  activeTab === tab && styles.activeTabBaseText,
                ])}
              >
                {tab}
              </BaseTextBold>
              {activeTab === tab && <View style={styles.underline} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Documents List */}
        <View style={styles.list}>
          {activeTab === "TDS" ? (
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.keyboardAvoidingView}
            >
              <ScrollView
                contentContainerStyle={styles.tdsScrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.tdsContainer}>
                  <BaseTextBold style={styles.tdsTitle}>Upload TDS Document</BaseTextBold>
                  <BaseText style={styles.tdsDescription}>
                    Please select a project and upload your TDS document.
                  </BaseText>
                    {/* Invoice Number Input */}
                    <View style={styles.inputContainer}>
                    <BaseText style={styles.inputLabel}>Invoice Number</BaseText>
                    <TextInput
                      style={[
                        styles.textInput,
                        invoiceNumberError ? styles.textInputError : null
                      ]}
                      placeholder="Enter Invoice No (min 8 digits)"
                      value={invoiceNumber}
                      onChangeText={handleInvoiceNumberChange}
                      editable={!uploadingTDS}
                      placeholderTextColor={colors.text2}
                      keyboardType="numeric"
                      maxLength={20}
                    />
                    {invoiceNumberError ? (
                      <BaseText style={styles.inputErrorText}>{invoiceNumberError}</BaseText>
                    ) : null}
                  </View>
                  {/* Project Selection Dropdown */}
                  <View style={styles.inputContainer}>
                    <BaseText style={styles.inputLabel}>Select Project</BaseText>
                    <DropDown
                      options={projects.map((project: any) => project.project_name)}
                      selected={selectedProject?.project_name || "Choose Project"}
                      onSelect={(projectName: string) => {
                        const project = projects.find((p: any) => p.project_name === projectName);
                        setSelectedProject(project);
                      }}
                    />
                  </View>
                  
                
                  
                  {/* File Selection */}
                  <TouchableOpacity
                    style={styles.filePickerButton}
                    onPress={handleFilePicker}
                    disabled={uploadingTDS || checkingPermissions}
                  >
                    <BaseText style={styles.filePickerText}>
                      {checkingPermissions 
                        ? 'Checking Permissions...' 
                        : selectedTDSFile 
                          ? selectedTDSFile.name 
                          : 'Select Document'
                      }
                    </BaseText>
                    {checkingPermissions ? (
                      <ActivityIndicator size="small" color={colors.Primary_Blue} />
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
                      (!selectedProject || !selectedTDSFile || !isInvoiceNumberValid(invoiceNumber) || uploadingTDS || tdsUploadLoading) && styles.uploadButtonDisabled
                    ]}
                    onPress={handleTDSUpload}
                    disabled={!selectedProject || !selectedTDSFile || !isInvoiceNumberValid(invoiceNumber) || uploadingTDS || tdsUploadLoading}
                  >
                    {(uploadingTDS || tdsUploadLoading) ? (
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
                  style={styles.iconButton}
                >
                  {colors.currentTheme === "light" ? (
                    <Imagepath.ATTACHMENT_SVG width={28} height={28} />
                  ) : (
                    <Imagepath.Eye_D width={28} height={28} />
                  )}
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <BaseText style={{ color: "#000", padding: "32%" }}>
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

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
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
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent:'space-between',
    borderBottomWidth: 1,
    borderBottomColor: GlobalStyles.colors.Primary_Grey,
    width:'92%',
    alignSelf:'center',
    marginTop:'5%'
  },
  tabItem: {
    // marginRight: 50,
    flex:1,
    justifyContent:'space-between'
  },
  tabBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Cement_Gray,
    textAlign:'center',
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  activeTabBaseText: {
    color: colors.text5,
  },
  underline: {
    marginTop: 6,
    height: 3,
    backgroundColor: colors.text5,
    bottom:-2,
    width: '100%',
  },
  list: {
    paddingTop: 8,
    width:wp('90'),
    alignSelf:'center'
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
    justifyContent: 'space-between',
    backgroundColor: GlobalStyles.colors.Light_Gray,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Primary_Grey,
    borderStyle: 'dashed',
    marginBottom: 16,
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