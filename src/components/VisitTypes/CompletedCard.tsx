import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";

// Data type from API
export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
};

const CompletedCard: React.FC<{ data: VisitData[] }> = ({ data }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formatTime = (time: string) => {
    const date = new Date(`1970-01-01T${time}`);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      weekday: "long",
    });
  };

  return (
    <View>
      {data.map((ele, index) => (
        <TouchableOpacity
          key={index}
          activeOpacity={0.9}
          onPress={() => navigation.navigate("CompletedDetails", { visit: ele })}
        >
          <Card>
            <View style={styles.cardContent}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Imagepath.LOCATION_SVG />
                <Text style={styles.title}>{ele.property_name}</Text>
                <View style={{ marginLeft: "auto" }}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>

              <Text style={styles.subtitle}>{ele.address || "No address provided"}</Text>

              <Text style={styles.text}>
                Visit Date:{" "}
                <Text style={styles.normalText}>{formatDate(ele.visit_date)}</Text>
              </Text>

              <Text style={styles.text}>
                Visit Time:{" "}
                <Text style={styles.normalText}>{formatTime(ele.visit_time)}</Text>
              </Text>

              <Text style={styles.text}>
                CRM/Handover Person:{" "}
                <Text style={styles.normalText}>{ele.crm_person}</Text>
              </Text>

              <View style={styles.completedButton}>
                <Text style={styles.completedButtonText}>Completed</Text>
              </View>

              <TouchableOpacity
                onPress={() => navigation.navigate("Feedback", { visit: ele })}
                style={styles.feedbackButton}
              >
                <Text style={styles.feedbackButtonText}>Give Feedback</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default CompletedCard;
const styles = StyleSheet.create({
  cardContent: {
    gap: 6,
  },
  title: {
     fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    marginLeft: 15,
  },
  subtitle: {
    fontSize: 13,
    color: GlobalStyles.colors.Cement_Gray,
    marginBottom: 12,
    marginLeft: 55,
    marginTop: -20,
  },
  text: {
    fontSize: 14,
    color: "#333",
    fontWeight: "bold",
  },
  normalText: {
    fontWeight: "normal",
  },
  completedButton: {
    backgroundColor: GlobalStyles.colors.Primary_Green,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  completedButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  feedbackButton: {
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 95,
    backgroundColor: "#fff",
    borderRadius: 50,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Blue,
  },
  feedbackButtonText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 14,
    fontWeight: "bold",
  },
});
