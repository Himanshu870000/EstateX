import React, { useContext } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Linking,
  TouchableOpacity,
  Platform
} from "react-native";
import Card from "../../ReusableComponents/Card";
import BackButton from "../../ReusableComponents/BackButton";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BaseText from "../Common/BaseText";
import BaseTextBold from "../Common/BaseTextBold";
import { useSelector } from "react-redux";
import { RFValue } from "react-native-responsive-fontsize";
import { openLocation } from "../../Utils/Helper";
import { ThemeContext } from '../../theme/ThemeProvider';

const CancelledDetails: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();


  const { colors } = useContext(ThemeContext);
  const styles = style(colors);


  const visit_details = useSelector((state: any) => state.user.visits?.current_visit?.visit_details);
  console.log(visit_details);


  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (time: string) => {
    if (!time) return 'N/A';
    
    try {
      // Handle different time formats
      let date: Date;
      
      if (time.includes('Z') || time.includes('+')) {
        // This is a UTC time string, parse it directly
        date = new Date(time);
      } else if (time.includes('T')) {
        // This is already a full ISO string
        date = new Date(time);
      } else {
        // This is a time-only string, assume it's local time
        date = new Date(`1970-01-01T${time}`);
      }
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        console.warn('Invalid time format:', time);
        return 'N/A';
      }
      
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      console.error('Error formatting time:', error, time);
      return 'N/A';
    }
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <BaseTextBold style={styles.title}>{visit_details?.property_name}</BaseTextBold>
          <TouchableOpacity
            onPress={() => {
              const lat = visit_details?.location?.latitude;
              const lng = visit_details?.location?.longitude;
              if (lat && lng) {
                const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
                Linking.openURL(url);
              }
            }}
          >
            <Image source={require('../../assets/SVGImages/Map/Map.png')} style={{ width: 90, height: 90, bottom: -20 }} />
          </TouchableOpacity>
        </View>

        <BaseText style={styles.bookingId}>Booking ID: {visit_details?.booking_id}</BaseText>

        <Card>
          <View style={styles.cardContent}>
            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>Unit Number:</BaseText>
                <BaseText style={styles.value}>{visit_details?.unit_details?.unit_number}</BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>Type:</BaseText>
                <BaseText style={styles.value}>{visit_details?.unit_details?.type}</BaseText>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>Customer ID:</BaseText>
                <BaseText style={styles.value}>{visit_details?.unit_details?.customer_id ? visit_details?.unit_details?.customer_id : '-'}</BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>Super Built-up Area:</BaseText>
                <BaseText style={styles.value}>{visit_details?.unit_details?.super_built_up_area}</BaseText>
              </View>
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
              <BaseTextBold style={styles.sectionTitle}>Visit Details</BaseTextBold>
              <View style={styles.cancelledBadge}>
                <BaseTextBold style={styles.cancelledBaseText}>Cancelled</BaseTextBold>
              </View>
            </View>

            <View style={styles.centerRow}>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={[styles.value, styles.centeredValue]}>{formatDate(visit_details?.visit_info?.visit_date)}</BaseTextBold>
                <BaseText style={[styles.label, styles.centeredLabel]}>Visit Date</BaseText>
              </View>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={[styles.value, styles.centeredValue]}>{formatTime(visit_details?.visit_info?.visit_time)}</BaseTextBold>
                <BaseText style={[styles.label, styles.centeredLabel]}>Visit Time</BaseText>
              </View>
            </View>

            <View style={styles.centerRow}>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={[styles.value, styles.centeredValue]}>{visit_details?.visit_info?.completed_date ? formatDate(visit_details?.visit_info?.completed_date) : '-'}</BaseTextBold>
                <BaseText style={[styles.label, styles.centeredLabel]}>Visit Completed Date</BaseText>
              </View>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={[styles.value, styles.centeredValue]}>{visit_details?.visit_info?.completed_time ? formatTime(visit_details?.visit_info?.completed_time) : '-'}</BaseTextBold>
                <BaseText style={[styles.label, styles.centeredLabel]}>Visit Completed Time</BaseText>
              </View>
            </View>

            <View style={styles.centeredInnerCard}>
              <BaseTextBold style={[styles.value, styles.centeredValue]}>{visit_details?.visit_info?.crm_person ? visit_details?.visit_info?.crm_person : '-'}</BaseTextBold>
              <BaseText style={[styles.label, styles.centeredLabel]}>CRM-Handover Person</BaseText>
            </View>

            <View style={[styles.centeredInnerCard, { marginTop: 20 }]}>
              <BaseTextBold style={[styles.value, styles.centeredValue]}>{visit_details?.visit_info?.cancelReason}</BaseTextBold>
              <BaseText style={[styles.label, styles.centeredLabel]}>Reason for cancellation</BaseText>
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

export default CancelledDetails;

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.Light_Grey,
  },
  scrollContainer: {
    padding: 16,
    marginTop: -5,
    paddingBottom: 80,
  },
  title: {
    fontSize: RFValue(18),
    marginBottom: 8,
    color: colors.text,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginRight: 1,
    marginTop: 55
  },
  bookingId: {
    fontSize: RFValue(12),
    marginBottom: 35,
    color: colors.text1,
    marginTop: -30,
  },
  cardContent: {
    padding: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  column: {
    width: "48%",
  },
  label: {
    fontSize: RFValue(12),
    color: colors.text,
    marginTop: 6,
  },
  value: {
    fontSize: RFValue(12),
    color: colors.text2,
    marginTop: 6,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: RFValue(14),
    color:colors.text,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  cancelledBadge: {
    backgroundColor: GlobalStyles.colors.Primary_Red,
    paddingVertical: Platform.OS === 'ios' ? 10 : 0,
    paddingHorizontal: 16,
    borderRadius: 50,
  },
  cancelledBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(12),
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  centerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginBottom: 16,
  },
  fixedInnerCard: {
    width: '48%',
    backgroundColor: colors.Light_Grey,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  centeredInnerCard: {
    backgroundColor:  colors.Light_Grey,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  centeredValue: {
    color: colors.text5,
    fontSize: RFValue(14),
    textAlign: 'center',
    marginBottom:Platform.OS === 'ios' ? 10 : 0
  },
  centeredLabel: {
    fontWeight: "normal",
    fontSize: RFValue(12),
    textAlign: 'center',
    color: colors.text
  },
});
