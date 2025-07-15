import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import DropdownModal from '../../ReusableComponents/DropdownModal';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import FilterDropdown from '../../ReusableComponents/FilterDropdown';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const InvoiceDetailsScreen = ({route}) => {
  const navigation = useNavigation();
  const [selectedMonth, setSelectedMonth] = useState('This Month');

  const {item} = route.params;
  console.log('invoice item data -->', item);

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
  }) => {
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
            style={[
              styles.tagPaid,
              status === 'Unpaid' && {backgroundColor: 'red'},
              status === 'Overdue' && {backgroundColor: '#f59e0b'},
            ]}>
            {status}
          </BaseTextBold>
          <BaseTextBold style={styles.tagApproved}>{tdsStatus}</BaseTextBold>
        </View>

        <View style={styles.actionRow}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: 100,
              marginRight: 10,
            }}>
            <TouchableOpacity style={styles.iconCircle}>
              <Imagepath.EyeFullIcon />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconCircle}>
              <Imagepath.DownloadIconWhite />
            </TouchableOpacity>
          </View>
          {/* <TouchableOpacity style={styles.viewTdsButton}>
            <BaseTextBold style={styles.viewTdsBaseText}>
              {tdsSubmission ? 'View TDS' : 'Upload TDS'}
            </BaseTextBold>
          </TouchableOpacity> */}
        </View>
      </View>
    );
  };

  return (
    <>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView style={styles.container}>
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
          options={['This month', 'This Week', 'This Year']}
          selected={selectedMonth}
          onSelect={val => setSelectedMonth(val)}
        />

        <View style={styles.statusRow}>
          <BaseText style={[styles.statusTag, styles.paidTag]}>Paid</BaseText>
          <BaseText style={[styles.statusTag, styles.overdueTag]}>
            Overdue
          </BaseText>
          <BaseText style={[styles.statusTag, styles.unpaidTag]}>
            Unpaid
          </BaseText>
        </View>

        <BaseTextBold style={styles.comingSoonBanner}>
          Payment gateway "{item.details?.payment_gateway_note || 'COMING SOON'}
          "
        </BaseTextBold>

        {/* Render All Invoice Cards */}
        {item.details?.invoices?.map((invoice, index) => (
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
          />
        ))}
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: GlobalStyles.colors.Light_Grey,
    padding: 16,
    flex: 1,
  },
  projectName: {
    fontSize: RFValue(18),
    marginTop: 60,
  },
  bookingId: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    marginBottom: 16,
  },
  dropdown: {
    backgroundColor: GlobalStyles.colors.White,
    padding: 10,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 12,
    height: 48,
  },
  filterBaseText: {
    flex: 1,
    fontSize: RFValue(14),
    color: '#222',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
  },
  statusTag: {
    marginHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 90,
    fontWeight: '400',
    fontSize: RFValue(14),
    borderWidth: 1,
    textAlign: 'center',
    flex: 1,
    height: 36,
  },
  paidTag: {
    color: GlobalStyles.colors.Primary_Green,
    borderColor: GlobalStyles.colors.Primary_Green,
  },
  overdueTag: {
    color: GlobalStyles.colors.Primary_Orange,
    borderColor: GlobalStyles.colors.Primary_Orange,
  },
  unpaidTag: {
    color: GlobalStyles.colors.Primary_Red,
    borderColor: GlobalStyles.colors.Primary_Red,
  },
  comingSoonBanner: {
    backgroundColor: GlobalStyles.colors.Primary_Yellow,
    padding: 8,
    borderRadius: 6,
    textAlign: 'center',
    marginVertical: 12,
    fontSize: RFValue(13),
    color: GlobalStyles.colors.Black,
  },
  card: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: RFValue(16),
    marginBottom: 2,
  },
  cardSubTitle: {
    fontSize: RFValue(13),
    color: GlobalStyles.colors.Dark_Grey,
    marginBottom: 12,
  },
  line: {
    fontSize: RFValue(14),
    marginBottom: 6,
    color: GlobalStyles.colors.Dark_Grey,
  },
  value: {
    fontWeight: '600',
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
    fontSize: RFValue(12),
    fontWeight: '600',
  },
  tagApproved: {
    backgroundColor: '#21B354',
    color: '#fff',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 12,
    fontSize: RFValue(12),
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
  },
  viewTdsButton: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: 16,
    paddingVertical: 6,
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
    // width: '48%'
  },
  iconCircle: {
    backgroundColor: '#0079D0',
    padding: 10,
    borderRadius: 25,
    height: 40,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default InvoiceDetailsScreen;
