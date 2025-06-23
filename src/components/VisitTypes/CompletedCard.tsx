import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";

// Define the data type
type VisitData = {
  title: string;
  address: string;
  visitDate: string;
  visitTime: string;
  handoverPerson: string;
};

const data: VisitData[] = [
  {
    title: "Ramky One Karnival",
    address: "2nd Phase, 4th cross, 16th Main Rd,...",
    visitDate: "24/5/2023, Wednesday",
    visitTime: "11:00 AM",
    handoverPerson: "Manoj Desai",
  },
];

const UpcomingCard: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View>
      {data.map((ele, index) => (
        <TouchableOpacity
          key={index}
          activeOpacity={0.9}
          onPress={() => navigation.navigate("CompletedDetails")}
        >
          <Card>
            <View style={styles.cardContent}>
              <View style={{ flexDirection: "row" }}>
                <Imagepath.LOCATION_SVG />
                <Text style={styles.title}>{ele.title}</Text>
                <View style={{ marginLeft: 70 }}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>
              <Text style={styles.subtitle}>{ele.address}</Text>
              <Text style={styles.text}>
                Visit Date: <Text style={styles.normalText}>{ele.visitDate}</Text>
              </Text>
              <Text style={styles.text}>
                Visit Time: <Text style={styles.normalText}>{ele.visitTime}</Text>
              </Text>
              <Text style={styles.text}>
                CRM/Handover Person: <Text style={styles.normalText}>{ele.handoverPerson}</Text>
              </Text>

              <View style={styles.upcomingButton}>
                <Text style={styles.upcomingButtonText}>Completed</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('Feedback')} style={styles.feedbackButton}>
                <Text style={styles.feedbackButtonText}>Give Feedback</Text>
              </TouchableOpacity>

            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default UpcomingCard;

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
  upcomingButton: {
    backgroundColor: GlobalStyles.colors.Primary_Green,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  upcomingButtonText: {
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
