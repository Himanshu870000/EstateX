import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import BackButton from '../../ReusableComponents/BackButton';
import { useNavigation } from '@react-navigation/native';

const InfoCard = ({ icon, title, children }) => (
  <View style={styles.infoCard}>
    <View style={styles.iconCircle}>{icon}</View>
    <Text style={styles.infoTitle}>{title}</Text>
    {children}
  </View>
);

const Accordion = ({ title, children }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={styles.accordion}>
      <TouchableOpacity
        style={styles.accordionHeader}
        onPress={() => setExpanded(!expanded)}
      >
        <Text style={styles.accordionTitle}>{title}</Text>
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color="#000" />
      </TouchableOpacity>
      {expanded && <View style={styles.accordionContent}>{children}</View>}
    </View>
  );
};

const UnitDetailScreen = () => {
  const navigation=useNavigation();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} >
        <BackButton onPress={()=>navigation.goBack()}/>

        <Text style={styles.heading}>Ramky Estates & Farms Limited</Text>
        <Text style={styles.subHeading}>Booking ID: 0090</Text>

        <View style={styles.cardRow}>
          <InfoCard
            icon={<SimpleLineIcons name="location-pin" size={20} color="#fff" />}
            title="Corporate Address"
          >
            <Text style={styles.cardContent}>10th Floor, Ramky Grandiose Gachibowli, Hyderabad-32</Text>
          </InfoCard>
        </View>

        <View style={styles.cardRow}>
          <InfoCard
            icon={<SimpleLineIcons name="phone" size={20} color="#fff" />}
            title="Phone"
          >
            <Text style={styles.cardContent}>+91 40 2301 5000</Text>
          </InfoCard>
          <InfoCard
            icon={<SimpleLineIcons name="globe" size={20} color="#fff" />}
            title="Website"
          >
            <Text
              style={[styles.cardContent, { color: '#007AFF' }]}
              onPress={() => Linking.openURL('https://www.ramkyestates.com')}
            >
              www.ramkyestates.com
            </Text>
          </InfoCard>
        </View>

        <Accordion title="Statement of Account">
          <View style={styles.detailRow}>
            <Text style={styles.label}>Project Name:</Text>
            <Text style={styles.value}>Ramky One Odyssey</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Customer Name:</Text>
            <Text style={styles.value}>Aman Mehta</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Co-applicant:</Text>
            <Text style={styles.value}>Arjun Mehta</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Date of Statement:</Text>
            <Text style={styles.value}>14 April, 2025</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Unit Number:</Text>
            <Text style={styles.value}>801</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Area in Sq. Ft:</Text>
            <Text style={styles.value}>1235</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Agreement of Sale Date:</Text>
            <Text style={styles.value}>1 April, 2025</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Agreement of Sale Value:</Text>
            <Text style={styles.value}>₹2,11,69,460.00</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>GST on AOS Value:</Text>
            <Text style={styles.value}>18%</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Total Sale Value with GST (A):</Text>
            <Text style={styles.value}>₹2,21,69,460.00</Text>
          </View>
        </Accordion>

        <Accordion title="Additional Charges">
          <View style={styles.detailRow}>
            <Text style={styles.label}>Corpus fund:</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Advance Maintenance + GST:</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Legal Charges + GST:</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Modification Charges + GST:</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Interest Payable + GST:</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Transfer Fee + GST:</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Additional Charges Total (B)</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Total Cost (Net Value){"\n"}Including Additional Charges (A):</Text>
            <Text style={styles.value}>₹2,21,69,460.00</Text>
          </View>
        </Accordion>

        <Accordion title="Transaction Details">
          <View style={styles.detailRow}>
            <Text style={styles.label}>Transaction Amount (Annexure I):</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Received Amount (Annexure II):</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Due payable as per invoiced{"\n"}amount (D):</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Interest Paid:</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Total Due Payable (F):</Text>
            <Text style={styles.value}>₹10,000</Text>
          </View>
        </Accordion>

      </ScrollView>
      <View style={styles.fixedButtonWrapper}>
        <TouchableOpacity style={styles.downloadBtn}>
          <Text style={styles.downloadText}>Download PDF</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UnitDetailScreen;

const styles = StyleSheet.create({
  container: {
    // flex:1,
    padding: 20,
    backgroundColor: '#f9f9f9',
    paddingBottom: 80,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backText: {
    fontSize: 16,
    marginLeft: 6,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  subHeading: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
  },
  cardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    minWidth: '45%',
    elevation: 2,
  },
  iconCircle: {
    backgroundColor: '#0c4ca3',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoTitle: {
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 4,
  },
  cardContent: {
    fontSize: 13,
    color: '#333',
  },
  accordion: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginVertical: 6,
    padding: 10,
    elevation: 1,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding:10
  },
  accordionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  accordionContent: {
    marginTop: 10,
    paddingLeft: 10,
  },
  downloadBtn: {
    backgroundColor: '#0c4ca3',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
  },
  downloadText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fixedButtonWrapper: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },

});
