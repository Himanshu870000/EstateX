import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Card from "../../ReusableComponents/Card";
import Imagepath from "../../Utils/imagepath";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import GlassmorphismEffect from "../../ReusableComponents/GlassmorphismEffect";
import FastImage from "react-native-fast-image";
import BaseText from "../Common/BaseText";

const data = [
  {
    icon: <Imagepath.SUPPORT_SVG />,
    title: "Maintenance",
    id: "ODY-001",
    description: "Garbage not being disposed properly in the B-Block",
    date: "25/5/2025",
    status: "Resolved",
  },
  {
    icon: <Imagepath.SUPPORT_SVG />,
    title: "Failure",
    id: "ODY-002",
    description: "Street Lights are not working in the A-Block",
    date: "25/5/2025",
    status: "Pending",
  },
];

const SupportType = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [showPreRateModal, setShowPreRateModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [showThankYou, setShowThankYou] = useState(false);

  const handleStarPress = (index: number) => {
    setSelectedRating(index);
  };

  const renderCustomStars = () => (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => handleStarPress(star)}>
          {selectedRating >= star ? (
            <Imagepath.YELLOW_STAR style={styles.starIcon} />
          ) : (
            <Imagepath.STAR_SVG style={styles.starIcon} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {data.map((item, index) => (
          <Card key={index}>
            <View style={styles.headerRow}>
              {item.icon}
              <View style={styles.titleContainer}>
                <View style={styles.titleRow}>
                  <BaseText style={styles.title}>{item.title}</BaseText>
                  <View
                    style={[
                      styles.statusBadge,
                      item.status === "Resolved"
                        ? styles.resolved
                        : styles.pending,
                    ]}
                  >
                    <BaseText style={styles.statusBaseText}>{item.status}</BaseText>
                  </View>
                </View>
                <BaseText style={styles.id}>{item.id}</BaseText>
              </View>
            </View>

            <View style={styles.infoRow}>
              <BaseText style={styles.label}>Description: </BaseText>
              <BaseText style={styles.description}>{item.description}</BaseText>
            </View>

            <View style={styles.infoRow}>
              <BaseText style={styles.label}>Created Date: </BaseText>
              <BaseText style={styles.date}>{item.date}</BaseText>
            </View>

            {item.title === "Maintenance" && (
              <TouchableOpacity
                style={styles.rateButton}
                onPress={() => setShowPreRateModal(true)}
              >
                <BaseText style={styles.rateButtonBaseText}>Rate Us</BaseText>
              </TouchableOpacity>
            )}
          </Card>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("ServiceRequest")}
      >
        <BaseText style={styles.buttonBaseText}>Create New Request</BaseText>
      </TouchableOpacity>

      {/* Modal 1: Pre-Rating Confirmation */}
      <GlassmorphismEffect
        showModal={showPreRateModal}
        modalHandler={() => setShowPreRateModal(false)}
      >
        <TouchableOpacity
          onPress={() => setShowPreRateModal(false)}
          style={{ alignSelf: "flex-end" }}
        >
          <Imagepath.CLOSE_SVG height={20} width={20} />
        </TouchableOpacity>

        <BaseText style={styles.modalTitle}>Are you happy with the solution?</BaseText>
        <BaseText style={styles.modalSubtitle}>Continue to close the ticket.</BaseText>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.raiseButton]}
            onPress={() => {
              setShowPreRateModal(false);
              navigation.navigate("ServiceRequest");
            }}
          >
            <BaseText style={styles.blueBaseText}>Raise Again</BaseText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.continueButton]}
            onPress={() => {
              setShowPreRateModal(false);
              setShowThankYou(false);
              setSelectedRating(0);
              setShowRateModal(true);
            }}
          >
            <BaseText style={styles.whiteBaseText}>Continue</BaseText>
          </TouchableOpacity>
        </View>
      </GlassmorphismEffect>

      {/* Modal 2: Rating Modal */}
      <GlassmorphismEffect
        showModal={showRateModal}
        modalHandler={() => setShowRateModal(false)}
      >
        {!showThankYou ? (
          <>
            <View style={{ width: "100%", alignItems: "flex-end" }}>
              <TouchableOpacity onPress={() => setShowRateModal(false)}>
                <Imagepath.CLOSE_SVG height={20} width={20} />
              </TouchableOpacity>
            </View>
            <BaseText style={styles.modalTitle}>Rate Us</BaseText>
            <BaseText style={styles.modalSubtitle}>Help us improve</BaseText>
            <BaseText style={styles.modalNote}>We are here for you</BaseText>

            {renderCustomStars()}

            <TouchableOpacity
              style={styles.blueButton}
              onPress={() => setShowThankYou(true)}
            >
              <BaseText style={styles.whiteBaseText}>Submit</BaseText>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <FastImage
              source={Imagepath.THUMB_GIF}
              style={styles.thankGif}
              resizeMode={FastImage.resizeMode.contain}
            />
            <BaseText style={styles.thankTitle}>Thank you for rating us!</BaseText>
            <BaseText style={styles.thankMessage}>
              We appreciate you taking the time to share your thoughts.
            </BaseText>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowRateModal(false)}
            >
              <BaseText style={styles.closeButtonBaseText}>Close</BaseText>
            </TouchableOpacity>
          </>
        )}
      </GlassmorphismEffect>
    </View>
  );
};

export default SupportType;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  titleContainer: {
    marginLeft: 12,
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  id: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
    flexWrap: "wrap",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
  },
  description: {
    fontSize: 14,
    color: "#555",
    flex: 1,
  },
  date: {
    fontSize: 14,
    color: "#555",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  resolved: {
    backgroundColor: "#22c55e",
  },
  pending: {
    backgroundColor: "#f97316",
  },
  statusBaseText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  rateButton: {
    marginTop: 12,
    alignSelf: "center",
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 8,
    paddingHorizontal: 110,
    borderRadius: 20,
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 1,
  },
  rateButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 14,
    fontWeight: "600",
  },
  button: {
    position: "absolute",
    bottom: 1,
    left: 1,
    right: 1,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 14,
    borderRadius: 50,
    alignItems: "center",
    elevation: 5,
  },
  buttonBaseText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  modalSubtitle: {
    color: "#ddd",
    fontSize: 14,
    marginBottom: 10,
    textAlign: "center",
  },
  modalNote: {
    color: "#ccc",
    fontSize: 16,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 5,
  },
  blueButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal:90,
    paddingVertical:10,
    borderRadius:50,
    marginTop:30
  },
  whiteButton: {
    backgroundColor: GlobalStyles.colors.White,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Blue,
  },
  blueBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 16,
    fontWeight: "600",
  },
  whiteBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: 16,
    fontWeight: "600",
  },
  starsRow: {
    flexDirection: "row",
    marginVertical: 10,
    justifyContent: "center",
  },
  starIcon: {
    marginHorizontal: 6,
  },
  thankGif: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  thankTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
  },
  thankMessage: {
    color: "#eee",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 20,
  },
  closeButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingHorizontal: 80,
    paddingVertical: 10,
    borderRadius: 20,
  },
  closeButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: "bold",
  },
  continueButton:{
    backgroundColor:GlobalStyles.colors.Dark_Blue,
    paddingHorizontal:30,
    paddingVertical:10,
    borderRadius:50,
    left:10,
    top:30,
    marginBottom:30
  },
  raiseButton:{
    backgroundColor:GlobalStyles.colors.White,
    paddingHorizontal:20,
    paddingVertical:10,
    borderRadius:50,
    right:10,
    top:30,
    marginBottom:30
  }
});
