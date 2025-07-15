import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import Card from "../ReusableComponents/Card";
import Imagepath from "../Utils/imagepath";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import BackButton from "../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BaseText from "../components/Common/BaseText";
import BaseTextBold from "../components/Common/BaseTextBold";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const data = [
  {
    title: "Interior Services",
    subtitle: "Livspace",
    address:
      "Survey No. 40, Hope Farm Junction, Khatha no - 509, 475/40/2, Whitefield Main Rd, Bengaluru, Karnataka 560066.",
    phoneNumber: "+91 8035383192",
  },
  {
    title: "Furniture Services",
    subtitle: "Wooden Street",
    address: "No 192/6, Sarjapur Main Road, Dommasandra, Bangalore 562125.",
    phoneNumber: "+91 9314444747",
  },
  {
    title: "For Other Services",
    phoneNumber: "+91 9876543210",
  },
];

const ServiceScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={{flex:1}}>
    <BackButton onPress={()=>navigation.goBack()}/>

    <ScrollView style={styles.container}>
      <BaseTextBold style={styles.header}>Services</BaseTextBold>

      {data.map((item, index) => (
        <Card key={index} style={styles.card}>
          {/* Icon and Title Row */}
          <View style={styles.iconTitleRow}>
            <Imagepath.SERVICE_SVG width={30} height={30} />
            <BaseTextBold style={styles.title}>{item.title}</BaseTextBold>
          </View>

          {/* Remaining BaseText aligned to left */}
          {item.subtitle && <BaseText style={styles.subtitle}>{item.subtitle}</BaseText>}
          {item.address && <BaseText style={styles.address}>{item.address}</BaseText>}
          <BaseText style={styles.phone}>{item.phoneNumber}</BaseText>
        </Card>
      ))}
    </ScrollView>
    </View>
  );
};

export default ServiceScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  header: {
    fontSize: RFValue(20),
    marginBottom: 30,
    marginTop:60,
  },
  card: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 12,
    elevation: 3,
  },
  iconTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: RFValue(16),
    marginLeft: 8, 
  },
  subtitle: {
    fontSize: RFValue(12),
    fontWeight: "600",
    marginBottom: 4,
    marginTop:15
  },
  address: {
    fontSize: RFValue(12),
    marginBottom: 4,
  },
  phone: {
    fontSize: RFValue(12),
    fontWeight: "500",
    marginTop: 4,
  },
});
