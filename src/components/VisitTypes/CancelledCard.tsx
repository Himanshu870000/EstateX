import React from "react";
import { View,StyleSheet, TouchableOpacity } from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import BaseText from "../Common/BaseText";
import BaseTextBold from "../Common/BaseTextBold";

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
                <BaseTextBold style={styles.title}>{ele.title}</BaseTextBold>
                <View style={{ marginLeft: 70 }}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>
              <BaseTextBold style={styles.subtitle}>{ele.address}</BaseTextBold>
              <BaseTextBold style={styles.BaseText}>Visit Date: <BaseText style={{fontWeight:'normal'}}>{ele.visitDate}</BaseText></BaseTextBold>
              <BaseTextBold style={styles.BaseText}>Visit Time: <BaseText style={{fontWeight:'normal'}}>{ele.visitTime}</BaseText></BaseTextBold>
              <BaseTextBold style={styles.BaseText}>Cancelled On: <BaseText style={{fontWeight:"normal"}}>{ele.cancelledOn}</BaseText></BaseTextBold>
              <BaseTextBold style={styles.BaseText}>Remarks: {ele.remarks}</BaseTextBold>

              <View style={styles.cancelledButton}>
                <BaseTextBold style={styles.cancelledButtonBaseText}>Cancelled</BaseTextBold>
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
  BaseText: {
    fontSize: 14,
  },
  cancelledButton: {
    marginTop: 12,
    backgroundColor: "red",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: "flex-start",
  },
  cancelledButtonBaseText: {
    color: "white",
  }
});
