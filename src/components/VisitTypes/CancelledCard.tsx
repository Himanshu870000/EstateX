import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";

type CancelledVisit = {
  title: string;
  address: string;
  visitDate: string;
  visitTime: string;
  cancelledOn: string;
  remarks: string;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'CancelledDetails'>;

const data: CancelledVisit[] = [
  {
    title: 'Ramky One Karnival',
    address: '2nd Phase, 4th cross, 16th Main Rd,...',
    visitDate: '24/5/2023, Wednesday',
    visitTime: '11:00 AM',
    cancelledOn: '24/5/2023, Wednesday',
    remarks: '-',
  },
];

const CancelledCard: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View>
      {data.map((ele, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => navigation.navigate("CancelledDetails")}
          activeOpacity={0.85}
        >
          <Card>
            <View style={styles.cardContent}>
              <View style={{ flexDirection: 'row' }}>
                <Imagepath.LOCATION_SVG />
                <Text style={styles.title}>{ele.title}</Text>
                <View style={{ marginLeft: 70 }}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>
              <Text style={styles.subtitle}>{ele.address}</Text>
              <Text style={styles.text}>Visit Date: <Text style={{fontWeight:'normal'}}>{ele.visitDate}</Text></Text>
              <Text style={styles.text}>Visit Time: <Text style={{fontWeight:'normal'}}>{ele.visitTime}</Text></Text>
              <Text style={styles.text}>Cancelled On: <Text style={{fontWeight:"normal"}}>{ele.cancelledOn}</Text></Text>
              <Text style={styles.text}>Remarks: {ele.remarks}</Text>

              <View style={styles.cancelledButton}>
                <Text style={styles.cancelledButtonText}>Cancelled</Text>
              </View>
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default CancelledCard;

const styles = StyleSheet.create({
  cardContent: {
    gap: 8,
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
    fontWeight:'bold'
  },
  cancelledButton: {
    marginTop: 12,
    backgroundColor: "red",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: "flex-start",
  },
  cancelledButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});
