import React, { useContext, useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Text,
  Platform,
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
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { getInvoices } from '../../redux/Slices/authSlice/thunk';
import { useAppDispatch } from '../SplashScreen';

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
  const dispatch = useAppDispatch();

  const { selectedFilter } = route.params;
  const { invoices, loading, userInfo } = useSelector((state: RootState) => state.user);
  
  // Extract the correct data structure from the API response
  const item: any = useMemo(() => {
    console.log('Raw invoices data:', invoices);
    if (invoices?.invoices && Array.isArray(invoices.invoices) && invoices.invoices.length > 0) {
      console.log('First invoice item:', invoices.invoices[0]);
      return invoices.invoices[0]; // Get the first item from the invoices array
    }
    console.log('No invoices data found');
    return {};
  }, [invoices]);

  useFocusEffect(
    React.useCallback(() => {
      const params = {
        userEmail: (userInfo as any)?.customerData?.matchedUser?.Email,
        filter: selectedMonth.toUpperCase().replace(/\s+/g, '_')
      };
      dispatch(getInvoices(params))
    }, [dispatch, selectedMonth])
  );

  const filterOptions = ['Today', 'This Week', 'This Month', 'This Year'];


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

  const handleViewButton=(document_url:string)=>{
    setSelectedDoc(document_url);
    setShowViewer(true)
  }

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
            <TouchableOpacity onPress={() => handleViewButton(document_url)}
              style={styles.iconCircle}>
              <Imagepath.EyeFullIcon />
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.iconCircle}>
              <Imagepath.DownloadIconWhite />
            </TouchableOpacity> */}
          </View>
        </View>
      </View>
    );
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
              onSelect={val => setSelectedMonth(val)}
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
    fontSize: RFValue(18),
    marginTop: '12%',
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