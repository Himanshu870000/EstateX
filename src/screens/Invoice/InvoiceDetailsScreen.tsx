import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import DropdownModal from '../../ReusableComponents/DropdownModal';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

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
}: any) => {
  return (
    <View style={styles.card}>
      <BaseTextBold style={styles.cardTitle}>{title}</BaseTextBold>
      <BaseText style={styles.cardSubTitle}>Invoice No.: {invoiceNo}</BaseText>

      <BaseText style={styles.line}>Receipt No: <BaseText style={styles.value}>{receiptNo}</BaseText></BaseText>
      <BaseText style={styles.line}>Amount: <BaseText style={styles.value}>{amount}</BaseText></BaseText>
      <BaseText style={styles.line}>Invoice Date: <BaseText style={styles.value}>{invoiceDate}</BaseText></BaseText>
      <BaseText style={styles.line}>Payment Date: <BaseText style={styles.value}>{paymentDate}</BaseText></BaseText>
      <BaseText style={styles.line}>Unpaid Amount: <BaseText style={styles.value}>{unpaidAmount}</BaseText></BaseText>
      <BaseText style={styles.line}>TDS Submission: <BaseText style={styles.value}>{tdsSubmission}</BaseText></BaseText>
      <BaseText style={styles.line}>Days Overdue: <BaseText style={styles.value}>{daysOverdue}</BaseText></BaseText>

      <View style={styles.cardTags}>
        <BaseTextBold style={[
          styles.tagPaid,
          status === 'Unpaid' && { backgroundColor: 'red' },
          status === 'Overdue' && { backgroundColor: '#f59e0b' },
        ]}>
          {status}
        </BaseTextBold>

        <BaseTextBold
          style={[
            styles.tagApproved,
            tdsStatus === 'TDS Not Submitted' && {
              backgroundColor: '#d1d5db',
              color: '#000',
            },
            tdsStatus === 'TDS Approved' && {
              backgroundColor: '#22c55e',
              color: '#fff',
            },
          ]}
        >
          {tdsStatus}
        </BaseTextBold>
      </View>

      <View style={styles.actionRow}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 100, marginRight: 10 }}>
          <TouchableOpacity style={styles.iconCircle}>
            <Imagepath.EYE_BLUE_SVG />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconCircle}>
            <Imagepath.DOWNLOAD_BLUE_SVG />
          </TouchableOpacity>
        </View>

        {tdsStatus === 'TDS Approved' ? (
          <TouchableOpacity style={styles.viewTdsButton}>
            <BaseTextBold style={styles.viewTdsBaseText}>View TDS</BaseTextBold>
          </TouchableOpacity>
        ) : (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity style={styles.uploadTdsButton}>
              <BaseTextBold style={styles.uploadTdsText}>Upload TDS</BaseTextBold>
            </TouchableOpacity>
            <TouchableOpacity style={styles.payNowButton}>
              <BaseTextBold style={styles.payNowText}>Pay Now</BaseTextBold>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const InvoiceDetailsScreen = () => {
  const navigation = useNavigation();
  const [filterList, setFilterList] = useState<any>([
    { label: 'This month', value: 0 },
    { label: 'Option1', value: 1 },
    { label: 'Option2', value: 2 },
  ]);

  return (
    <>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView style={styles.container}>
        <BaseTextBold style={styles.projectName}>Ramky One North</BaseTextBold>
        <BaseText style={styles.bookingId}>Booking ID: 0090</BaseText>

        <DropdownModal
          placeholder={'This month'}
          data={filterList}
          onSelect={(item) => {}}
          style={styles.dropdown}
        />

        <View style={styles.statusRow}>
          <BaseText style={[styles.statusTag, styles.paidTag]}>Paid</BaseText>
          <BaseText style={[styles.statusTag, styles.overdueTag]}>Overdue</BaseText>
          <BaseText style={[styles.statusTag, styles.unpaidTag]}>Unpaid</BaseText>
        </View>

        <BaseTextBold style={styles.comingSoonBanner}>
          Payment gateway "COMING SOON"
        </BaseTextBold>

        <InvoiceCard
          title="30 Days from booking"
          invoiceNo="0090"
          receiptNo="RM001"
          amount="₹5,66,255"
          invoiceDate="25/5/2025"
          paymentDate="25/5/2025"
          unpaidAmount="₹0"
          tdsSubmission="-"
          daysOverdue="2"
          status="Overdue"
          tdsStatus="TDS Not Submitted"
        />

        <InvoiceCard
          title="Basement Slab of respective block"
          invoiceNo="0090"
          receiptNo="RM001"
          amount="₹5,66,255"
          invoiceDate="25/5/2025"
          paymentDate="25/5/2025"
          unpaidAmount="₹0"
          tdsSubmission="-"
          daysOverdue="0"
          status="Unpaid"
          tdsStatus="TDS Not Submitted"
        />

        <InvoiceCard
          title="Plinth Beam Completion"
          invoiceNo="0092"
          receiptNo="RM002"
          amount="₹4,32,100"
          invoiceDate="01/6/2025"
          paymentDate="05/6/2025"
          unpaidAmount="₹0"
          tdsSubmission="Plinth.jpg"
          daysOverdue="0"
          status="Paid"
          tdsStatus="TDS Approved"
        />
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
    fontSize: 18,
    marginTop: 60,
  },
  bookingId: {
    fontSize: 14,
    color:GlobalStyles.colors.Dark_Grey,
    marginBottom: 16,
  },
  dropdown: {
    backgroundColor: GlobalStyles.colors.White,
    padding: 10,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Grey,
    flexDirection: 'row',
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
    fontSize: 14,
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
    fontSize: 13,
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
    fontSize: 16,
    marginBottom: 2,
  },
  cardSubTitle: {
    fontSize: 13,
    color: GlobalStyles.colors.Dark_Grey,
    marginBottom: 12,
  },
  line: {
    fontSize: 14,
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
    backgroundColor:GlobalStyles.colors.Primary_Green,
    color: GlobalStyles.colors.White,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  tagApproved: {
    backgroundColor: GlobalStyles.colors.Primary_Green,
    color: GlobalStyles.colors.White,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    fontSize: 12,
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
    borderColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: GlobalStyles.colors.White,
  },
  uploadTdsText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: '600',
  },
  payNowButton: {
    backgroundColor: GlobalStyles.colors.White,
    borderColor:GlobalStyles.colors.Dark_Grey,
    borderWidth:1,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
  },
  payNowText: {
    color: GlobalStyles.colors.Dark_Grey,
    fontWeight: '600',
  },
});

export default InvoiceDetailsScreen;
