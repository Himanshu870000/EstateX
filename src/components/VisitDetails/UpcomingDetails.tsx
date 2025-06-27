import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BackButton from "../../ReusableComponents/BackButton";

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
  { label: "CRM-Handover Person", value: "Manoj Desai" },
];

const UpcomingDetails: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
         <BackButton onPress={()=>navigation.goBack()}/>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Ramky One Karnival</Text>
             <Image source={require('../../assets/SVGImages/Map/Map.png')}
             style={{width:90,height:90,bottom:-20}}/>
          </View>
          <Text style={styles.bookingId}>Booking ID: {data[0].value}</Text>
        </View>

        {/* First Card */}
        <Card>
          <View>
            <View style={styles.row}>
              <View style={styles.column}>
                <Text style={styles.label}>{data[1].label}:</Text>
                <Text style={styles.value}>{data[1].value}</Text>
              </View>
              <View style={styles.column}>
                <Text style={styles.label}>{data[2].label}:</Text>
                <Text style={styles.value}>{data[2].value}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.column}>
                <Text style={styles.label}>{data[3].label}:</Text>
                <Text style={styles.value}>{data[3].value}</Text>
              </View>
              <View style={styles.column}>
                <Text style={styles.label}>{data[4].label}:</Text>
                <Text style={styles.value}>{data[4].value}</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Visit Details Card */}
        <Card>
          <View>
            <View style={styles.headerRow}>
              <Text style={styles.sectionTitle}>Visit Details</Text>
              <View style={styles.upcomingButton}>
                <Text style={styles.upcomingButtonText}>Scheduled</Text>
              </View>
            </View>

            <View style={styles.centerRow}>
              {[5, 6].map((index) => (
                <View key={index} style={styles.fixedInnerCard}>
                  <Text
                    style={[
                      styles.value,
                      { color: GlobalStyles.colors.Dark_Blue, fontSize: 20 },
                    ]}
                  >
                    {data[index].value}
                  </Text>
                  <Text
                    style={[
                      styles.label,
                      { fontWeight: "normal", fontSize: 14 },
                    ]}
                  >
                    {data[index].label}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.centeredInnerCard}>
              <Text
                style={[
                  styles.value,
                  { color: GlobalStyles.colors.Dark_Blue, fontSize: 20 },
                ]}
              >
                {data[7].value}
              </Text>
              <Text
                style={[
                  styles.label,
                  { fontWeight: "normal", fontSize: 14 },
                ]}
              >
                {data[7].label}
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Fixed Bottom Buttons */}
      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.navigate("CancelVisit")}
        >
          <Text style={styles.cancelButtonText}>Cancel Visit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rescheduleButton}
          onPress={() => navigation.navigate("Reschedule")}
        >
          <Text style={styles.rescheduleButtonText}>Reschedule</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UpcomingDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 120,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginRight:1,
    marginTop:20
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: GlobalStyles.colors.Black,
  },
  bookingId: {
    fontSize: 16,
    marginBottom: 35,
    color: "#333",
    marginTop:-30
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
  centeredInnerCard: {
    backgroundColor: GlobalStyles.colors.Pearl_Grey,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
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
  upcomingButton: {
    backgroundColor: GlobalStyles.colors.Dark_Orange,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 50,
  },
  upcomingButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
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
  rescheduleButton: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 12,
    borderRadius: 50,
    alignItems: "center",
  },
  rescheduleButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 12,
    borderRadius: 50,
    alignItems: "center",
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 1,
  },
  cancelButtonText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 16,
    fontWeight: "600",
  },
});