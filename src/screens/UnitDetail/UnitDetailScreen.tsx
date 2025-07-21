import React, { useState } from 'react';
import {
  View,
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
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

const InfoCard = ({ icon, title, children }) => (
  <View style={styles.infoCard}>
    <View style={styles.titleRow}>
      <View style={styles.iconCircle}>{icon}</View>
      <BaseTextBold style={styles.infoTitle}>{title}</BaseTextBold>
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
        <BaseTextBold
          style={[
            styles.accordionTitle,
            expanded && styles.accordionTitleActive,
          ]}
        >
          {title}
        </BaseTextBold>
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
        <BaseTextBold style={styles.heading}>Ramky Estates & Farms Limited</BaseTextBold>
        <BaseText style={styles.subHeading}>Booking ID: 0090</BaseText>

        <View style={styles.cardRow}>
          <InfoCard
            icon={<Imagepath.LOCATION_SVG width={30} height={30} />}
            title="Corporate Address"
          >
            <BaseText style={styles.cardContent}>
              10th Floor, Ramky Grandiose Gachibowli, Hyderabad-32
            </BaseText>
          </InfoCard>
        </View>

        <View style={styles.cardRow}>
          <InfoCard icon={<Imagepath.CALL_SVG />} title="Phone">
            <BaseText style={styles.cardContent}>+91 40 2301 5000</BaseText>
          </InfoCard>
          <InfoCard icon={<Imagepath.WEBSITE_SVG />} title="Website">
            <BaseText
              style={styles.linkBaseText}
              onPress={() => Linking.openURL('https://www.ramkyestates.com')}
            >
              www.ramkyestates.com
            </BaseText>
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
              <BaseText style={styles.label}>{label}</BaseText>
              <BaseText style={styles.value}>{value}</BaseText>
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
              <BaseText style={styles.label}>{label}</BaseText>
              <BaseText style={styles.value}>{value}</BaseText>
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
              <BaseText style={styles.label}>{label}</BaseText>
              <BaseText style={styles.value}>{value}</BaseText>
            </View>
          ))}
        </Accordion>
      </ScrollView>

      <View style={styles.fixedButtonWrapper}>
        <TouchableOpacity style={styles.downloadBtn}>
          <BaseTextBold style={styles.downloadBaseText}>Download PDF</BaseTextBold>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UnitDetailScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    paddingBottom: 80,
  },
  heading: {
    fontSize: RFValue(16),
    marginTop: 60,
  },
  subHeading: {
    fontSize: RFValue(12),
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
    backgroundColor: GlobalStyles.colors.White,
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
    fontSize: RFValue(12),
    color: '#000',
  },
  cardContent: {
    fontSize: RFValue(10),
    color: '#333',
  },
  linkBaseText: {
    fontSize: RFValue(10),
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
    fontSize: RFValue(13),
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
  downloadBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14)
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
    fontSize: RFValue(12),
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: RFValue(12),
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
});
