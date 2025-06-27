import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import DropdownModal from '../../ReusableComponents/DropdownModal';
import Imagepath from '../../Utils/imagepath';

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
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSubTitle}>Invoice No.: {invoiceNo}</Text>

        <Text style={styles.line}>Receipt No: <Text style={styles.value}>{receiptNo}</Text></Text>
        <Text style={styles.line}>Amount: <Text style={styles.value}>{amount}</Text></Text>
        <Text style={styles.line}>Invoice Date: <Text style={styles.value}>{invoiceDate}</Text></Text>
        <Text style={styles.line}>Payment Date: <Text style={styles.value}>{paymentDate}</Text></Text>
        <Text style={styles.line}>Unpaid Amount: <Text style={styles.value}>{unpaidAmount}</Text></Text>
        <Text style={styles.line}>TDS Submission: <Text style={styles.value}>{tdsSubmission}</Text></Text>
        <Text style={styles.line}>Days Overdue: <Text style={styles.value}>{daysOverdue}</Text></Text>

        <View style={styles.cardTags}>
          <Text style={[
            styles.tagPaid,
            status === 'Unpaid' && { backgroundColor: 'red' },
            status === 'Overdue' && { backgroundColor: '#f59e0b' },
          ]}>
            {status}
          </Text>
          <Text style={styles.tagApproved}>{tdsStatus}</Text>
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
            <Text style={styles.viewTdsText}>
              {tdsSubmission ? 'View TDS' : 'Upload TDS'}
            </Text>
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
        <Text style={styles.projectName}>Ramky One North</Text>
        <Text style={styles.bookingId}>Booking ID: 0090</Text>

        {/* Filter + Status Tags */}
        <DropdownModal
          placeholder={'This month'}
          data={filterList}
          onSelect={(item) => {
          }}
          style={styles.dropdown}
        />

        <View style={styles.statusRow}>
          <Text style={[styles.statusTag, styles.paidTag]}>Paid</Text>
          <Text style={[styles.statusTag, styles.overdueTag]}>Overdue</Text>
          <Text style={[styles.statusTag, styles.unpaidTag]}>Unpaid</Text>
        </View>

        <Text style={styles.comingSoonBanner}>
          Payment gateway <Text style={{ fontWeight: 'bold' }}>"COMING SOON"</Text>
        </Text>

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
  backText: {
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
  filterText: {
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
  viewTdsText: {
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
