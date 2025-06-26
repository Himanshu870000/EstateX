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
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";

const InfoCard = ({ icon, title, children }) => (
  <View style={styles.infoCard}>
    <View style={styles.titleRow}>
      <View style={styles.iconCircle}>{icon}</View>
      <Text style={styles.infoTitle}>{title}</Text>
    </View>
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
        <Text
          style={[
            styles.accordionTitle,
            expanded && styles.accordionTitleActive,
          ]}
        >
          {title}
        </Text>
        <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={expanded ? '#0c4ca3' : '#000'}
        />
      </TouchableOpacity>
      {expanded && <View style={styles.accordionContent}>{children}</View>}
    </View>
  );
};

const UnitDetailScreen = () => {

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.heading}>Ramky Estates & Farms Limited</Text>
        <Text style={styles.subHeading}>Booking ID: 0090</Text>

        <View style={styles.cardRow}>
          <InfoCard
            icon={<Imagepath.LOCATION_SVG width={30} height={30} />}
            title="Corporate Address"
          >
            <Text style={styles.cardContent}>
              10th Floor, Ramky Grandiose Gachibowli, Hyderabad-32
            </Text>
          </InfoCard>
        </View>

        <View style={styles.cardRow}>
          <InfoCard icon={<Imagepath.CALL_SVG />} title="Phone">
            <Text style={styles.cardContent}>+91 40 2301 5000</Text>
          </InfoCard>
          <InfoCard icon={<Imagepath.WEBSITE_SVG />} title="Website">
            <Text
              style={styles.linkText}
              onPress={() => Linking.openURL('https://www.ramkyestates.com')}
            >
              www.ramkyestates.com
            </Text>
          </InfoCard>
        </View>

        <Accordion title="Statement of Account">
          {[
            ['Project Name:', 'Ramky One Odyssey'],
            ['Customer Name:', 'Aman Mehta'],
            ['Co-applicant:', 'Arjun Mehta'],
            ['Date of Statement:', '14 April, 2025'],
            ['Unit Number:', '801'],
            ['Area in Sq. Ft:', '1235'],
            ['Agreement of Sale Date:', '1 April, 2025'],
            ['Agreement of Sale Value:', '₹2,11,69,460.00'],
            ['GST on AOS Value:', '18%'],
            ['Total Sale Value with GST (A):', '₹2,21,69,460.00'],
          ].map(([label, value], index) => (
            <View style={styles.detailRow} key={index}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </Accordion>

        <Accordion title="Additional Charges">
          {[
            ['Corpus fund:', '₹10,000'],
            ['Advance Maintenance + GST:', '₹10,000'],
            ['Legal Charges + GST:', '₹10,000'],
            ['Modification Charges + GST:', '₹10,000'],
            ['Interest Payable + GST:', '₹10,000'],
            ['Transfer Fee + GST:', '₹10,000'],
            ['Additional Charges Total (B)', '₹10,000'],
            [
              'Total Cost (Net Value)\nIncluding Additional Charges (A):',
              '₹2,21,69,460.00',
            ],
          ].map(([label, value], index) => (
            <View style={styles.detailRow} key={index}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </Accordion>

        <Accordion title="Transaction Details">
          {[
            ['Transaction Amount (Annexure I):', '₹10,000'],
            ['Received Amount (Annexure II):', '₹10,000'],
            ['Due payable as per invoiced\namount (D):', '₹10,000'],
            ['Interest Paid:', '₹10,000'],
            ['Total Due Payable (F):', '₹10,000'],
          ].map(([label, value], index) => (
            <View style={styles.detailRow} key={index}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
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
    padding: 20,
    backgroundColor: '#f9f9f9',
    paddingBottom: 80,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginTop: 60,
  },
  subHeading: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
    marginTop: 10,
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  iconCircle: {
    backgroundColor: '#0c4ca3',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTitle: {
    fontWeight: '600',
    fontSize: 14,
    color: '#000',
  },
  cardContent: {
    fontSize: 12,
    color: '#333',
  },
  linkText: {
    fontSize: 12,
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
  accordion: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginVertical: 6,
    padding: 10,
    elevation: 1,
    marginBottom: 30
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
  },
  accordionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  accordionTitleActive: {
    color: '#0c4ca3',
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
