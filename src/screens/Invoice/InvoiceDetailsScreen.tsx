import React, { useContext, useState, useMemo } from 'react';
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
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import DropdownModal from '../../ReusableComponents/DropdownModal';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import FilterDropdown from '../../ReusableComponents/FilterDropdown';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { RFValue } from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import { ThemeContext } from '../../theme/ThemeProvider';
import DocumentViewerWeb from '../../ReusableComponents/DocumentViewerWeb';
import PDFViewerNew from '../../ReusableComponents/PDFViewerNew';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { getInvoices, fetchInvoicePDF } from '../../redux/Slices/authSlice/thunk';
import { useAppDispatch } from '../SplashScreen';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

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
}

interface RouteParams {
  item: any;
  selectedFilter?: string;
}

const InvoiceDetailsScreen = ({ route }: { route: { params: RouteParams } }) => {
  const navigation = useNavigation();
  const [selectedMonth, setSelectedMonth] = useState('This Month');
  const [selectedDoc, setSelectedDoc] = useState<string | null>('');
  const [showViewer, setShowViewer] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] =
    useState<string>('All');
  
  // PDF viewer states
  const [showPDFViewer, setShowPDFViewer] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  
  // Download states
  const [downloadLoading, setDownloadLoading] = useState<{[key: string]: boolean}>({});
  
  // Permission states
  const [hasStoragePermission, setHasStoragePermission] = useState<boolean>(false);
  const [permissionChecked, setPermissionChecked] = useState<boolean>(false);
  
  const dispatch = useAppDispatch();

  const { selectedFilter } = route.params;
  const { invoices, loading, userInfo } = useSelector((state: RootState) => state.user);
  
  // Extract the correct data structure from the API response
  const item: any = useMemo(() => {
    console.log('Raw invoices data:', invoices);
    console.log('Route params item:', route.params.item);
    console.log('Selected month:', selectedMonth);
    
    // If we have route params item, try to find matching item from current API response
    if (route.params.item && invoices?.invoices) {
      const currentProjectName = route.params.item.details?.project_name;
      const matchingItem = invoices.invoices.find((inv: any) => 
        inv.details?.project_name === currentProjectName
      );
      
      if (matchingItem) {
        console.log('Found matching item for project:', currentProjectName);
        return matchingItem;
      }
    }
    
    // Fallback to first invoice from API response
    if (invoices?.invoices && Array.isArray(invoices.invoices) && invoices.invoices.length > 0) {
      console.log('Using first invoice from API:', invoices.invoices[0]);
      return invoices.invoices[0];
    }
    
    console.log('No invoices data found');
    return {};
  }, [invoices, route.params.item, selectedMonth]);

  useFocusEffect(
    React.useCallback(() => {
      const params = {
        userEmail: (userInfo as any)?.customerData?.matchedUser?.Email,
        filter: selectedMonth.toUpperCase().replace(/\s+/g, '_')
      };
      console.log('Fetching invoices with params:', params);
      dispatch(getInvoices(params));
    }, [dispatch, selectedMonth, userInfo])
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

  const filterOptions = ['This Month', 'This Year', 'Last Month', 'Last Year'];


  // Filter invoices based on selected status
  const filteredInvoices = useMemo(() => {
    console.log('Item details:', item?.details);
    console.log('Item invoices:', item?.details?.invoices);
    if (!item?.details?.invoices) return [];

    if (selectedStatusFilter === 'All') {
      return item.details.invoices;
    }

    return item.details.invoices.filter((invoice: any) => {
      const status = invoice.status?.[0] || '';
      return status.toLowerCase() === selectedStatusFilter.toLowerCase();
    });
  }, [item?.details?.invoices, selectedStatusFilter]);

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const handleViewButton = async (receiptNo: string, documentType: string = 'INV') => {
    try {
      console.log('🔍 Opening PDF for receipt:', receiptNo, 'type:', documentType);
      
      // Reset states
      setPdfError(null);
      setPdfBlob(null);
      setPdfLoading(true);
      setShowPDFViewer(true);
      
      // Fetch PDF from SAP API
      const result = await dispatch(fetchInvoicePDF({
        documentNumber: receiptNo,
        documentType: documentType
      })).unwrap();
      
      console.log('✅ PDF fetched successfully, size:', result.size);
      setPdfBlob(result);
      setPdfLoading(false);
      
    } catch (error: any) {
      console.error('❌ Error fetching PDF:', error);
      setPdfError(error.message || 'Failed to load PDF document');
      setPdfLoading(false);
    }
  };

  const handlePDFClose = () => {
    setShowPDFViewer(false);
    setPdfBlob(null);
    setPdfError(null);
    setPdfLoading(false);
  };

  // Permission handling functions
  const checkStoragePermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        // For Android API level 30+ (Android 11+), we don't need storage permission for Downloads folder
        if (Platform.Version >= 30) {
          console.log('✅ Android 11+ detected, no storage permission needed');
          // Test if we can write to the public Downloads folder
          try {
            const testPath = `/storage/emulated/0/Download/test_${Date.now()}.txt`;
            await ReactNativeBlobUtil.fs.writeFile(testPath, 'test', 'utf8');
            await ReactNativeBlobUtil.fs.unlink(testPath);
            console.log('✅ Public Downloads folder accessible');
            return true;
          } catch (error) {
            console.log('❌ Public Downloads folder not accessible:', error);
            return false;
          }
        }
        
        // For older Android versions, check WRITE_EXTERNAL_STORAGE permission
        const granted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
        );
        console.log('🔍 Android storage permission check:', granted);
        return granted;
      } else {
        // For iOS, check if we can access Documents directory
        try {
          const testPath = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/test.txt`;
          await ReactNativeBlobUtil.fs.writeFile(testPath, 'test', 'utf8');
          await ReactNativeBlobUtil.fs.unlink(testPath);
          console.log('✅ iOS Documents directory accessible');
          return true;
        } catch (error) {
          console.log('❌ iOS Documents directory not accessible:', error);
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
          console.log('✅ Android 11+ detected, no permission request needed');
          return true;
        }
        
        // For older Android versions, request WRITE_EXTERNAL_STORAGE permission
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission Required',
            message: 'This app needs access to your device storage to download invoice PDF files.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'Grant Permission',
          }
        );
        
        const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
        console.log('🔍 Android storage permission request result:', isGranted);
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
          ]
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
          ]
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

  const handleDownloadButton = async (receiptNo: string, documentType: string = 'INV') => {
    try {
      console.log('📥 Starting download for receipt:', receiptNo, 'type:', documentType);
      
      setDownloadLoading(prev => ({ ...prev, [receiptNo]: true }));
      
      // Ensure we have storage permission before proceeding
      const hasPermission = await ensureStoragePermission();
      if (!hasPermission) {
        console.log('❌ Storage permission not granted');
        setDownloadLoading(prev => ({ ...prev, [receiptNo]: false }));
        return;
      }
      
      // Fetch PDF from SAP API
      const result = await dispatch(fetchInvoicePDF({
        documentNumber: receiptNo,
        documentType: documentType
      })).unwrap();
      
      console.log('✅ PDF fetched for download, size:', result.size);
      
      // Convert blob to base64
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const base64Content = base64Data.split(',')[1];
          
          // Create filename with timestamp
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          const fileName = `Invoice_${receiptNo}_${timestamp}.pdf`;
          
          // Determine download path based on platform
          let downloadPath: string;
          if (Platform.OS === 'android') {
            // Use the system's public Downloads folder
            downloadPath = `/storage/emulated/0/Download/${fileName}`;
          } else {
            downloadPath = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${fileName}`;
          }
          
          console.log('📁 Saving PDF to:', downloadPath);
          
          // Write the file
          await ReactNativeBlobUtil.fs.writeFile(downloadPath, base64Content, 'base64');
          console.log('✅ PDF downloaded successfully to:', downloadPath);
          
          setDownloadLoading(prev => ({ ...prev, [receiptNo]: false }));
          Alert.alert(
            'Download Complete',
            `Invoice PDF has been downloaded successfully!\n\nFile: ${fileName}\nLocation: ${Platform.OS === 'android' ? 'System Downloads folder' : 'Documents folder'}`,
            [{ text: 'OK' }]
          );
          
        } catch (writeError) {
          console.error('❌ Error writing download file:', writeError);
          setDownloadLoading(prev => ({ ...prev, [receiptNo]: false }));
          Alert.alert('Download Failed', 'Failed to save PDF file to device.');
        }
      };
      
      reader.onerror = () => {
        console.error('❌ FileReader error:', reader.error);
        setDownloadLoading(prev => ({ ...prev, [receiptNo]: false }));
        Alert.alert('Download Failed', 'Failed to process PDF data.');
      };
      
      reader.readAsDataURL(result);
      
    } catch (error: any) {
      console.error('❌ Error downloading PDF:', error);
      setDownloadLoading(prev => ({ ...prev, [receiptNo]: false }));
      Alert.alert('Download Failed', error.message || 'Failed to download PDF document.');
    }
  };

  console.log("filteredInvoices---->", filteredInvoices)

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
    document_url
  }: InvoiceCardProps) => {
    return (
      <View style={styles.card}>
        <BaseTextBold style={styles.cardTitle}>{title}</BaseTextBold>
        <BaseText style={styles.cardSubTitle}>
          Invoice No.: {invoiceNo}
        </BaseText>

        <BaseText style={styles.line}>
          Receipt No: <BaseText style={styles.value}>{receiptNo}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Amount: <BaseText style={styles.value}>{amount}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Invoice Date: <BaseText style={styles.value}>{invoiceDate}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Payment Date: <BaseText style={styles.value}>{paymentDate}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Unpaid Amount:{' '}
          <BaseText style={styles.value}>{unpaidAmount}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          TDS Submission:{' '}
          <BaseText style={styles.value}>{tdsSubmission || '-'}</BaseText>
        </BaseText>
        <BaseText style={styles.line}>
          Days Overdue: <BaseText style={styles.value}>{daysOverdue}</BaseText>
        </BaseText>

        <View style={styles.cardTags}>
          <BaseTextBold
            style={
              [
                styles.tagPaid,
                status === 'Unpaid' && { backgroundColor: 'red' },
                status === 'Overdue' && { backgroundColor: '#f59e0b' },
              ] as any
            }>
            {status}
          </BaseTextBold>
          <BaseTextBold style={styles.tagApproved}>{tdsStatus}</BaseTextBold>
          {/* <TouchableOpacity style={styles.viewTdsButton}>
            <BaseTextBold style={styles.viewTdsBaseText}>
              {tdsSubmission ? 'View TDS' : 'Upload TDS'}
            </BaseTextBold>
          </TouchableOpacity> */}
        </View>

        <View style={styles.actionRow}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: 100,
              marginRight: 10,
            }}>
            <TouchableOpacity onPress={() => handleViewButton(receiptNo)}
              style={styles.iconCircle}>
              <Imagepath.EyeFullIcon />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => handleDownloadButton(receiptNo)}
              style={[
                styles.iconCircle,
                !hasStoragePermission && permissionChecked && styles.iconCircleDisabled
              ]}
              disabled={downloadLoading[receiptNo] || (!hasStoragePermission && permissionChecked)}>
              {downloadLoading[receiptNo] ? (
                <View style={styles.loadingIcon}>
                  <ActivityIndicator size="small" color={GlobalStyles.colors.White} />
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
    console.log('Month filter changed to:', month);
  };

  const handleStatusFilter = (status: string) => {
    setSelectedStatusFilter(status);
  };


  return (
    <>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <BaseTextBold style={styles.loadingText}>Loading invoices...</BaseTextBold>
          </View>
        ) : !item?.details ? (
          <View style={styles.noDataContainer}>
            <BaseTextBold style={styles.noDataText}>No invoice data available</BaseTextBold>
            <BaseText style={styles.noDataSubText}>Please check your filter selection or try again later.</BaseText>
          </View>
        ) : (
          <>
            {/* Project Info */}
            <BaseTextBold style={styles.projectName}>
              {item.details?.project_name || 'N/A'}
            </BaseTextBold>
            <BaseText style={styles.bookingId}>
              Booking ID: {item.details?.booking_id || 'N/A'}
            </BaseText>

            {/* Filter + Status Tags */}
            <FilterDropdown
              style={styles.dropdown}
              options={filterOptions}
              selected={selectedMonth}
              onSelect={handleMonthChange}
              isIconRight={false}
            />

            <View style={styles.statusRow}>
              <TouchableOpacity
                style={[
                  styles.statusTag,
                  styles.paidTag,
                  selectedStatusFilter === 'Paid' && styles.selectedPaidStatusTag,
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
                        selectedStatusFilter === 'Overdue' ? '#FFFFFF' : '#F59E0B',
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
                        selectedStatusFilter === 'Unpaid' ? '#FFFFFF' : '#EF4444',
                    },
                  ]}>
                  Unpaid
                </Text>
              </TouchableOpacity>
            </View>

            <BaseTextBold style={styles.comingSoonBanner}>
              Payment gateway "{item.details?.payment_gateway_note || 'COMING SOON'}
              "
            </BaseTextBold>

            {/* Render Filtered Invoice Cards */}
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice: any, index: number) => (
                <InvoiceCard
                  key={index}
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
                  tdsStatus={invoice.status?.[1] || 'TDS Not Submitted'}
                  document_url={invoice.document_url}
                />
              ))
            ) : (
              <View style={styles.noInvoicesContainer}>
                <BaseText style={styles.noInvoicesText}>No invoices found for the selected filter.</BaseText>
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
      <PDFViewerNew
        visible={showPDFViewer}
        pdfBlob={pdfBlob}
        onClose={handlePDFClose}
        loading={pdfLoading}
        error={pdfError}
      />
    </>
  );
};

const style = (colors: any) => StyleSheet.create({
  container: {
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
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
    textAlign: 'center'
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
    fontStyle: "italic",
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
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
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
    color: colors.text4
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
    backgroundColor: colors.Sky_Blue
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
});

export default InvoiceDetailsScreen;