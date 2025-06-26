import React, { useState } from "react";
import { JSX } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from "react-native";
import Imagepath from "../Utils/imagepath";
import Card from "../ReusableComponents/Card";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import BackButton from "../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";

type Bank = {
  id: string;
  name: string;
  region: string;
  rep: string;
  contact: string;
  icon: JSX.Element;
};

const bankDetails: Bank[] = [
  {
    id: "hdfc",
    name: "HDFC Bank",
    region: "Pan India",
    rep: "Rajeev Khandelwal",
    contact: "+91 8035383192",
    icon: <Imagepath.HDFC_BANK_SVG />,
  },
  {
    id: "icic",
    name: "ICIC Bank",
    region: "Pan India",
    rep: "Pooja Mehta",
    contact: "+91 9876543210",
    icon: <Imagepath.ICIC_BANK_SVG />,
  },
  {
    id: "union",
    name: "Union Bank Of India",
    region: "Pan India",
    rep: "Ankit Sharma",
    contact: "+91 9234567890",
    icon: <Imagepath.UNION_BANK_SVG />,
  },
];

const BankScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleCardPress = (bank: Bank) => {
    setSelectedBank(bank);
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Banking Partners</Text>

      <View style={styles.row}>
        {bankDetails.slice(0, 2).map((bank) => (
          <Card key={bank.id} style={styles.card as ViewStyle}>
            {bank.icon}
            <Text style={styles.bankName}>{bank.name}</Text>
            <Text style={styles.region}>{bank.region}</Text>
            <TouchableOpacity onPress={() => handleCardPress(bank)}>
              <Text style={styles.link}>View Details</Text>
            </TouchableOpacity>
          </Card>
        ))}
      </View>

      <View style={styles.centeredRow}>
        <Card style={styles.card as ViewStyle}>
          {bankDetails[2].icon}
          <Text style={styles.bankName}>{bankDetails[2].name}</Text>
          <Text style={styles.region}>{bankDetails[2].region}</Text>
          <TouchableOpacity onPress={() => handleCardPress(bankDetails[2])}>
            <Text style={styles.link}>View Details</Text>
          </TouchableOpacity>
        </Card>
      </View>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Imagepath.CLOSE_ICON_SVG width={20} height={20} />
            </TouchableOpacity>

            {selectedBank && (
              <View style={styles.modalContent}>
                <View style={styles.bankHeaderColumn}>
                  <View style={styles.bankHeaderRow}>
                    {selectedBank.icon}
                    <Text style={styles.modalTitle}>{selectedBank.name}</Text>
                  </View>
                  <Text style={styles.modalRegion}>{selectedBank.region}</Text>
                </View>

                <Text style={styles.detailsText}>
                  Bank Representative: {selectedBank.rep}
                </Text>
                <View style={styles.contactRow}>
                  <Text style={styles.detailsText}>
                    Contact: {selectedBank.contact}
                  </Text>
                  <Imagepath.CALL_ICON_SVG width={20} height={20} />
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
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
  modalBackground: ViewStyle;
  modalCard: ViewStyle;
  closeButton: ViewStyle;
  modalContent: ViewStyle;
  modalTitle: TextStyle;
  modalRegion: TextStyle;
  detailsText: TextStyle;
  contactRow: ViewStyle;
  bankHeaderRow: ViewStyle;
  bankHeaderColumn: ViewStyle;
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
    marginBottom: 30,
    marginTop: 60,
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
    textAlign: "center",
  },
  region: {
    fontSize: 12,
    color: "#555",
    textAlign: "left",
  },
  link: {
    color: GlobalStyles.colors.Primary_Blue,
    marginTop: 8,
    fontWeight: "600",
    textAlign: "center",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    width: "85%",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 4,
    zIndex: 1,
  },
  modalContent: {
    alignItems: "flex-start",
    gap: 8,
  },
  modalTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 8,
    marginBottom:28
  },
  modalRegion: {
    fontSize: 12,
    color: "#555",
    marginLeft: 55,
    bottom:20
  },
  detailsText: {
    fontSize: 12,
    color: "#333",
    textAlign: "left",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  bankHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bankHeaderColumn: {
    alignItems: "flex-start",
    marginBottom: 6,
  },
});
