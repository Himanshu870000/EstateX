import React, { useState } from "react";
import type { JSX } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from "react-native";
import BackButton from "../../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import BaseText from "../Common/BaseText";
import BaseTextBold from "../Common/BaseTextBold";

const months = [
  "June 2024 Updates",
  "May 2024 Updates",
  "April 2024 Updates",
  "March 2024 Updates",
];

const ProjectUpdates = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selected, setSelected] = useState<string | null>("June 2024 Updates");

  const [modalVisible, setModalVisible] = useState(false);
  const [ModalImage, setModalImage] = useState<JSX.Element | null>(null);

  const toggleDropdown = (month: string) => {
    setSelected((prev) => (prev === month ? null : month));
  };

  const handleImagePress = (ImageComponent: JSX.Element) => {
    setModalImage(ImageComponent);
    setModalVisible(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F5F5F5" }}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <BaseTextBold style={styles.title}>Ramky One Odyssey</BaseTextBold>
        <BaseText style={styles.subTitle}>Unit Number: 801, Block A</BaseText>

        {months.map((month, index) => (
          <View key={index} style={styles.cardWrapper}>
            <TouchableOpacity
              style={[
                styles.dropdownHeader,
                selected === month && styles.dropdownHeaderActive,
              ]}
              onPress={() => toggleDropdown(month)}
            >
              <BaseText
                style={[
                  styles.dropdownBaseText,
                  selected === month && styles.dropdownBaseTextActive,
                ]}
              >
                {month}
              </BaseText>

              <View style={{ marginLeft: "auto" }}>
                {selected === month ? (
                  <Imagepath.DOWN_ARROW_WHITE_SVG width={20} height={20} />
                ) : (
                  <Imagepath.DOWN_ARROW_SVG width={20} height={20} />
                )}
              </View>
            </TouchableOpacity>

            {selected === month && (
              <View style={styles.dropdownContent}>
                <BaseTextBold style={styles.sectionTitle}>Images</BaseTextBold>
                <View style={styles.imageRow}>
                  {/* Only this image opens the modal */}
                  <TouchableOpacity
                    onPress={() =>
                      handleImagePress(
                        <Imagepath.BUILDING_5_SVG width="100%" height="100%" />
                      )
                    }
                  >
                    <Imagepath.BUILDING_5_SVG />
                  </TouchableOpacity>

                  {/* No modal on press for this */}
                  <TouchableOpacity>
                    <Imagepath.BUILDING_6_SVG />
                  </TouchableOpacity>
                </View>

                <BaseTextBold style={[styles.sectionTitle, { marginTop: 16 }]}>
                  Videos
                </BaseTextBold>
                <View style={styles.imageRow}>
                  {/* No modal on press */}
                  <TouchableOpacity>
                    <Imagepath.VIDEO_1_SVG />
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Imagepath.VIDEO_2_SVG />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Fullscreen Modal with Close Icon */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalInner}>
            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Imagepath.CLOSE_SVG width={30} height={30} />
            </TouchableOpacity>

            {/* Display Image */}
            <View style={styles.imageWrapper}>{ModalImage}</View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ProjectUpdates;

const styles = StyleSheet.create({
  title: {
    marginTop: 80,
    fontSize: 24,
    paddingBottom: 10,
    marginLeft: 10,
  },
  subTitle: {
    fontSize: 16,
    paddingBottom: 30,
    marginLeft: 10,
  },
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  dropdownHeader: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  dropdownHeaderActive: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
  },
  dropdownBaseText: {
    fontSize: 16,
    color: "black",
  },
  dropdownBaseTextActive: {
    color: "white",
  },
  dropdownContent: {
    backgroundColor: "#fff",
    padding: 16,
    marginTop: 8,
    borderRadius: 8,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 8,
    color: "#333",
  },
  imageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalInner: {
    width: "90%",
    height: "80%",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 110,
    right: 10,
    zIndex: 2,
  },
  imageWrapper: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});
