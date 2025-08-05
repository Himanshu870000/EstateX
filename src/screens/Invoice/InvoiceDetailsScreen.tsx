import React, {useContext, useState} from 'react';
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
import { ThemeContext } from '../../theme/ThemeProvider';

const InvoiceDetailsScreen = ({route}) => {
  const navigation = useNavigation();
  const [selectedMonth, setSelectedMonth] = useState('This Month');
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  const {item} = route.params;
  console.log('invoice item data -->', item);
  const filteredInvoices = selectedStatus
  ? item.details?.invoices?.filter((invoice:any) => invoice.status?.[0] === selectedStatus)
  : item.details?.invoices;


  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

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
    console.log(status);
    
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
          <TouchableOpacity style={styles.viewTdsButton}>
            <BaseTextBold style={styles.viewTdsBaseText}>
              {tdsSubmission ? 'View TDS' : 'Upload TDS'}
            </BaseTextBold>
          </TouchableOpacity>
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
          
        </View>
      </View>
    );
  };
  const onSelectTag=(status:string)=>{
    setSelectedStatus(status)
  }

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
          <TouchableOpacity onPress={() => onSelectTag("Paid")}
          style={[
            styles.statusTag,
            {borderColor: selectedStatus === 'Paid' ? GlobalStyles.colors.White:GlobalStyles.colors.Primary_Green},
            {backgroundColor: selectedStatus === 'Paid' ? GlobalStyles.colors.Primary_Green:GlobalStyles.colors.White},
          ]}
        >
          <BaseText style={[ styles.paidTag,{color:selectedStatus === 'Paid' ? GlobalStyles.colors.White:GlobalStyles.colors.Primary_Green}]}>Paid</BaseText>
        </TouchableOpacity>
          <TouchableOpacity onPress={() => onSelectTag('Overdue')}
           style={[
            styles.statusTag,
            {borderColor: selectedStatus === 'Overdue' ? GlobalStyles.colors.White :GlobalStyles.colors.Primary_Orange},
            {backgroundColor: selectedStatus === 'Overdue' ? GlobalStyles.colors.Primary_Orange:GlobalStyles.colors.White}
          ]}>
            <BaseText style={[styles.overdueTag, {color:selectedStatus === 'Overdue' ? GlobalStyles.colors.White:GlobalStyles.colors.Primary_Orange}]}>Overdue</BaseText>
          </TouchableOpacity>
          <TouchableOpacity  onPress={() => onSelectTag('Unpaid')}
           style={[
            styles.statusTag,
            {borderColor: selectedStatus === 'Unpaid' ?GlobalStyles.colors.White:GlobalStyles.colors.Primary_Red},
            {backgroundColor: selectedStatus === 'Unpaid' ? GlobalStyles.colors.Primary_Red:GlobalStyles.colors.White}
          ]}>
          <BaseText style={[styles.unpaidTag, {color:selectedStatus === 'Unpaid' ? GlobalStyles.colors.White:GlobalStyles.colors.Primary_Red}]}>Unpaid</BaseText>
          </TouchableOpacity>
        </View>

        <BaseTextBold style={styles.comingSoonBanner}>
          Payment gateway "{item.details?.payment_gateway_note || 'COMING SOON'}
          "
        </BaseTextBold>

        {/* Render All Invoice Cards */}
        {console.log(item.details?.invoices?.status)
        }
        {filteredInvoices?.map((invoice, index) => (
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

const style = (colors: any) => StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    padding: 16,
    flex: 1,
  },
  projectName: {
    fontSize: RFValue(16),
    marginTop: 60,
    color:colors.text1
  },
  bookingId: {
    fontSize: RFValue(12),
    color:colors.text4,
    marginBottom: 16,
  },
  dropdown: {
    backgroundColor: colors.bgcard,
    // padding: 10,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 10,
    height: 48,
  },
  filterBaseText: {
    flex: 1,
    fontSize: RFValue(12),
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
    fontSize: RFValue(12),
    borderWidth: 1,
    textAlign: 'center',
    flex: 1,
    height: 36,
  },
  paidTag: {
    color: GlobalStyles.colors.Primary_Green,
    borderColor: GlobalStyles.colors.Primary_Green,
    textAlign:'center'
  },
  overdueTag: {
    color: GlobalStyles.colors.Primary_Orange,
    borderColor: GlobalStyles.colors.Primary_Orange,
    textAlign:'center'
  },
  unpaidTag: {
    color: GlobalStyles.colors.Primary_Red,
    borderColor: GlobalStyles.colors.Primary_Red,
    textAlign:'center'
  },
  comingSoonBanner: {
    backgroundColor: GlobalStyles.colors.Primary_Yellow,
    padding: 8,
    borderRadius: 6,
    textAlign: 'center',
    marginVertical: 12,
    fontSize: RFValue(11),
    color: GlobalStyles.colors.Black,
  },
  card: {
    backgroundColor: colors.bgcard,
    borderWidth:1,
    borderColor:colors.BorderColor,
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
    marginBottom: 2,
    color:colors.text1
  },
  cardSubTitle: {
    fontSize: RFValue(11),
    color:colors.text1,
    marginBottom: 12,
  },
  line: {
    fontSize: RFValue(12),
    marginBottom: 6,
    color:colors.text1,
  },
  value: {
    fontWeight: '600',
    color:colors.text4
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
    backgroundColor:colors.Sky_Blue
  },
  viewTdsButton: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Blue,
    backgroundColor:colors.secondary,
    paddingHorizontal: 16,
    // paddingVertical: 6,
    borderRadius: 20,
  },
  viewTdsBaseText: {
    color: colors.Sky_Blue,
    fontWeight: '600',
  },
  uploadTdsButton: {
    borderWidth: 1,
    borderColor: '#D8D8D8',
    flexDirection: 'row',
    // width: '48%'
  },
});

export default InvoiceDetailsScreen;