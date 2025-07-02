import React from "react";
import { View,StyleSheet, ScrollView,Image} from "react-native";
import Card from "../../ReusableComponents/Card";
import BackButton from "../../ReusableComponents/BackButton";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BaseText from "../Common/BaseText";


type DetailItem = {
  label: string;
  value: string;
};

const data: DetailItem[] = [
  { label: "Booking ID", value: "0090" },
  { label: "Unit Number", value: "7b-203" },
  { label: "Type", value: "2BHK" },
  { label: "Customer ID", value: "CUST12345" },
  { label: "Super Built-up Area", value: "1,750 sq.ft" },
  { label: "Visit Date", value: "24/3/2025" },
  { label: "Visit Time", value: "11:00 AM" },
  { label: "Visit Completed Date", value: "23/03/2025" },
  { label: "Visit Completed Time", value: "1:00 PM" },
  { label: "CRM-Handover Person", value: "Manoj Desai" },
  { label: "Reason for cancellation", value: "Not available" },
];

const CancelledDetails: React.FC = () => {
    const navigation =
      useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={styles.container}>
           <BackButton onPress={()=>navigation.goBack()}/>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        <View style={styles.titleRow}>
          <BaseText style={styles.title}>Ramky One Karnival</BaseText>
          <Image source={require('../../assets/SVGImages/Map/Map.png')}
                    style={{width:90,height:90,bottom:-20}}/>
        </View>
        <BaseText style={styles.bookingId}>Booking ID: {data[0].value}</BaseText>

        <Card>
          <View style={styles.cardContent}>
            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>{data[1].label}:</BaseText>
                <BaseText style={styles.value}>{data[1].value}</BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>{data[2].label}:</BaseText>
                <BaseText style={styles.value}>{data[2].value}</BaseText>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>{data[3].label}:</BaseText>
                <BaseText style={styles.value}>{data[3].value}</BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>{data[4].label}:</BaseText>
                <BaseText style={styles.value}>{data[4].value}</BaseText>
              </View>
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
              <BaseText style={styles.sectionTitle}>Visit Details</BaseText>
              <View style={styles.cancelledBadge}>
                <BaseText style={styles.cancelledBaseText}>Cancelled</BaseText>
              </View>
            </View>

            <View style={styles.centerRow}>
              {[5, 6].map((index) => (
                <View key={index} style={styles.fixedInnerCard}>
                  <BaseText style={[styles.value, styles.centeredValue]}>{data[index].value}</BaseText>
                  <BaseText style={[styles.label, styles.centeredLabel]}>{data[index].label}</BaseText>
                </View>
              ))}
            </View>

            <View style={styles.centerRow}>
              {[7, 8].map((index) => (
                <View key={index} style={styles.fixedInnerCard}>
                  <BaseText style={[styles.value, styles.centeredValue]}>{data[index].value}</BaseText>
                  <BaseText style={[styles.label, styles.centeredLabel]}>{data[index].label}</BaseText>
                </View>
              ))}
            </View>

            <View style={styles.centeredInnerCard}>
              <BaseText style={[styles.value, styles.centeredValue]}>{data[9].value}</BaseText>
              <BaseText style={[styles.label, styles.centeredLabel]}>{data[9].label}</BaseText>
            </View>

            <View style={[styles.centeredInnerCard, { marginTop: 20 }]}>
              <BaseText style={[styles.value, styles.centeredValue]}>{data[10].value}</BaseText>
              <BaseText style={[styles.label, styles.centeredLabel]}>{data[10].label}</BaseText>
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

export default CancelledDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
    color: GlobalStyles.colors.Black,
  },
    titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginRight:1,
    marginTop:25
  },
  bookingId: {
    fontSize: 16,
    marginBottom: 35,
    color: GlobalStyles.colors.Dark_Grey,
    marginTop:-30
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
    fontSize: 14,
    fontWeight: "500",
    color: GlobalStyles.colors.Black,
    marginTop: 6,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
    color: GlobalStyles.colors.Dark_Grey,
    marginTop: 6,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: GlobalStyles.colors.Black,
  },
  cancelledBadge: {
    backgroundColor: GlobalStyles.colors.Primary_Red,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 50,
  },
  cancelledBaseText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  centerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginBottom: 16,
  },
  fixedInnerCard: {
    width: 140,
    backgroundColor: GlobalStyles.colors.Pearl_Grey,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  centeredInnerCard: {
    backgroundColor: GlobalStyles.colors.Pearl_Grey,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  centeredValue: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 20,
  },
  centeredLabel: {
    fontWeight: "normal",
    fontSize: 14,
  },
});