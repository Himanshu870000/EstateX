import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image
} from "react-native";
import Card from "../../ReusableComponents/Card";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import BackButton from "../../ReusableComponents/BackButton";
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
  { label: "Visit Completed Date", value: "24/03/2025" },
  { label: "Visit Completed Time", value: "1:00 PM" },
  { label: "CRM-Handover Person", value: "Manoj Desai" },
  { label: "Very Good Visit", value: "Comments" },
];

const CompletedDetails: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
             <BackButton onPress={()=>navigation.goBack()}/>
          <View style={styles.titleRow}>
            <BaseText style={styles.title}>Ramky One Karnival</BaseText>
         <Image source={require('../../assets/SVGImages/Map/Map.png')}
                   style={{width:90,height:90,bottom:-30}}/>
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
              <View style={styles.completedBadge}>
                <BaseText style={styles.completedBaseText}>Completed</BaseText>
              </View>
            </View>

            <View style={styles.centerRow}>
              {[5, 6].map((index) => (
                <View key={index} style={styles.fixedInnerCard}>
                  <BaseText style={[styles.value, styles.centeredValue]}>
                    {data[index].value}
                  </BaseText>
                  <BaseText style={[styles.label, styles.centeredLabel]}>
                    {data[index].label}
                  </BaseText>
                </View>
              ))}
            </View>

            <View style={styles.centerRow}>
              {[7, 8].map((index) => (
                <View key={index} style={styles.fixedInnerCard}>
                  <BaseText style={[styles.value, styles.centeredValue]}>
                    {data[index].value}
                  </BaseText>
                  <BaseText style={[styles.label, styles.centeredLabel]}>
                    {data[index].label}
                  </BaseText>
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

      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity
          onPress={() => navigation.navigate("Feedback")}
          style={styles.feedbackButton}
        >
          <BaseText style={styles.feedbackButtonBaseText}>Give Feedback</BaseText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CompletedDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    color: GlobalStyles.colors.Black,
    marginTop:40
  },
  fixedButtonContainer: {
    position: "absolute",
    bottom: 1,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: GlobalStyles.colors.White,
    padding: 16,
    borderTopWidth: 0.5,
    borderColor: "#ccc",
    elevation: 10,
  },
  bookingId: {
    fontSize: 16,
    marginBottom: 35,
    color: GlobalStyles.colors.Dark_Grey,
    marginTop:-25
  },
  cardContent: {
    padding: 8,
  },
    titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    marginRight:1,
    marginTop:20,
  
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
  completedBadge: {
    backgroundColor: GlobalStyles.colors.Primary_Green,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 50,
  },
  completedBaseText: {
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
  buttonWrapper: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    borderRadius: 30,
    overflow: "hidden",
    elevation: 5,
  },
  feedbackButton: {
    paddingVertical: 14,
    alignItems: "center",
   backgroundColor:GlobalStyles.colors.Dark_Blue,
   borderRadius:50,
   paddingHorizontal:110
  },
  feedbackButtonBaseText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});