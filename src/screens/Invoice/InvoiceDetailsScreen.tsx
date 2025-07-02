import React, { useState } from 'react';
import { View,StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import DropdownModal from '../../ReusableComponents/DropdownModal';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';

const InvoiceDetailsScreen = () => {
  const navigation = useNavigation();
  const [filterList, setFilterList] = useState<any>([
    { label: 'This month', value: 0 },
    { label: 'Option1', value: 1 },
    { label: 'Option2', value: 2 },
  ]);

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
        <BaseText style={styles.cardTitle}>{title}</BaseText>
        <BaseText style={styles.cardSubTitle}>Invoice No.: {invoiceNo}</BaseText>

        <BaseText style={styles.line}>Receipt No: <BaseText style={styles.value}>{receiptNo}</BaseText></BaseText>
        <BaseText style={styles.line}>Amount: <BaseText style={styles.value}>{amount}</BaseText></BaseText>
        <BaseText style={styles.line}>Invoice Date: <BaseText style={styles.value}>{invoiceDate}</BaseText></BaseText>
        <BaseText style={styles.line}>Payment Date: <BaseText style={styles.value}>{paymentDate}</BaseText></BaseText>
        <BaseText style={styles.line}>Unpaid Amount: <BaseText style={styles.value}>{unpaidAmount}</BaseText></BaseText>
        <BaseText style={styles.line}>TDS Submission: <BaseText style={styles.value}>{tdsSubmission}</BaseText></BaseText>
        <BaseText style={styles.line}>Days Overdue: <BaseText style={styles.value}>{daysOverdue}</BaseText></BaseText>

        <View style={styles.cardTags}>
          <BaseText style={[
            styles.tagPaid,
            status === 'Unpaid' && { backgroundColor: 'red' },
            status === 'Overdue' && { backgroundColor: '#f59e0b' },
          ]}>
            {status}
          </BaseText>
          <BaseText style={styles.tagApproved}>{tdsStatus}</BaseText>
        </View>

        <View style={styles.actionRow}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between',width:100, marginRight: 10 }}>
            <TouchableOpacity style={styles.iconCircle}>
              <Imagepath.EyeFullIcon />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconCircle}>
              <Imagepath.DownloadIconWhite />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.viewTdsButton}>
            <BaseText style={styles.viewTdsBaseText}>
              {tdsSubmission ? 'View TDS' : 'Upload TDS'}
            </BaseText>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView style={styles.container}>
        {/* Project Info */}
        <BaseText style={styles.projectName}>Ramky One North</BaseText>
        <BaseText style={styles.bookingId}>Booking ID: 0090</BaseText>

        {/* Filter + Status Tags */}
        <DropdownModal
          placeholder={'This month'}
          data={filterList}
          onSelect={(item) => {
          }}
          style={styles.dropdown}
        />

        <View style={styles.statusRow}>
          <BaseText style={[styles.statusTag, styles.paidTag]}>Paid</BaseText>
          <BaseText style={[styles.statusTag, styles.overdueTag]}>Overdue</BaseText>
          <BaseText style={[styles.statusTag, styles.unpaidTag]}>Unpaid</BaseText>
        </View>

        <BaseText style={styles.comingSoonBanner}>
          Payment gateway <BaseText style={{ fontWeight: 'bold' }}>"COMING SOON"</BaseText>
        </BaseText>

        {/* Invoice Card */}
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
    backgroundColor: '#F5F5F5',
    padding: 16,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backBaseText: {
    fontSize: 16,
    marginLeft: 8,
    color: '#000',
  },
  projectName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  bookingId: {
    fontSize: 14,
    color: '#888',
    marginBottom: 16,
  },
  filterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 12,
    height: 48
  },
  filterBaseText: {
    flex: 1,
    fontSize: 14,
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
    fontSize: 14,
    borderWidth: 1,
    textAlign: 'center',
    flex: 1,
    height: 36
  },
  paidTag: {
    color: '#21B354',
    borderColor: '#21B354',
  },
  overdueTag: {
    color: '#f59e0b',
    borderColor: '#f59e0b',
  },
  unpaidTag: {
    color: 'red',
    borderColor: 'red',
  },
  comingSoonBanner: {
    backgroundColor: '#fcd34d',
    padding: 8,
    borderRadius: 6,
    textAlign: 'center',
    marginVertical: 12,
    fontSize: 13,
    color: '#000',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
    marginBottom: 2,
  },
  cardSubTitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  line: {
    fontSize: 14,
    marginBottom: 6,
    color: '#444',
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
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  tagApproved: {
    backgroundColor: '#21B354',
    color: '#fff',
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
  iconButton: {
    backgroundColor: '#02468F',
    padding: 10,
    borderRadius: 50,
  },
  viewTdsButton: {
    borderWidth: 1,
    borderColor: '#002d64',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  viewTdsBaseText: {
    color: '#002d64',
    fontWeight: '600',
  },
  dropdown: {
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 16,
    paddingHorizontal: 16,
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
        alignItems:'center',
        justifyContent:'center',
    },
});

export default InvoiceDetailsScreen;
