import React from "react";
import { View, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import Imagepath from "../Utils/imagepath";
import Card from "../ReusableComponents/Card";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";

const BankScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Banking Partners</Text>

      {/* First two cards side-by-side */}
      <View style={styles.row}>
        <Card style={styles.card as ViewStyle}>
          <Imagepath.HDFC_BANK_SVG />
          <Text style={styles.bankName}>HDFC Bank</Text>
          <Text style={styles.region}>Pan India</Text>
          <Text style={styles.link}>View Details</Text>
        </Card>

        <Card style={styles.card as ViewStyle}>
          <Imagepath.ICIC_BANK_SVG />
          <Text style={styles.bankName}>ICIC Bank</Text>
          <Text style={styles.region}>Pan India</Text>
          <Text style={styles.link}>View Details</Text>
        </Card>
      </View>

      {/* Last card centered with same width */}
      <View style={styles.centeredRow}>
        <Card style={styles.card as ViewStyle}>
          <Imagepath.UNION_BANK_SVG />
          <Text style={styles.bankName}>Union Bank Of India</Text>
          <Text style={styles.region}>Pan India</Text>
          <Text style={styles.link}>View Details</Text>
        </Card>
      </View>
    </View>
  );
};

export default BankScreen;

interface Styles {
  container: ViewStyle;
  title: TextStyle;
  row: ViewStyle;
  centeredRow: ViewStyle;
  card: ViewStyle;
  bankName: TextStyle;
  region: TextStyle;
  link: TextStyle;
}

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  centeredRow: {
    flexDirection: "row",
  },
  card: {
    flex: 1,
    maxWidth: "48%",
    marginHorizontal: 4,
    alignItems: "center",
    padding: 16,
  },
  bankName: {
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 8,
  },
  region: {
    fontSize: 14,
    color: "#555",
  },
  link: {
    color: GlobalStyles.colors.Primary_Blue,
    marginTop: 8,
    fontWeight: "600",
  },
});
