import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import BackButton from "../../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";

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

  const toggleDropdown = (month: string) => {
    if (selected === month) {
      setSelected(null);
    } else {
      setSelected(month);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F5F5F5" }}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <Text style={styles.title}>Ramky One Odyssey</Text>
        <Text style={styles.subTitle}>Unit Number: 801, Block A</Text>

        {months.map((month, index) => (
          <View key={index} style={styles.cardWrapper}>
            <TouchableOpacity
              style={[
                styles.dropdownHeader,
                selected === month && styles.dropdownHeaderActive,
              ]}
              onPress={() => toggleDropdown(month)}
            >
              <Text
                style={[
                  styles.dropdownText,
                  selected === month && styles.dropdownTextActive,
                ]}
              >
                {month}
              </Text>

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
                <Text style={styles.sectionTitle}>Images</Text>
                <View style={styles.imageRow}>
                  <Imagepath.BUILDING_5_SVG />
                  <Imagepath.BUILDING_6_SVG />
                </View>

                <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
                  Videos
                </Text>
                <View style={styles.imageRow}>
                  <Imagepath.VIDEO_1_SVG />
                  <Imagepath.VIDEO_2_SVG />
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default ProjectUpdates;

const styles = StyleSheet.create({
  title: {
    marginTop: 80,
    fontSize: 24,
    fontWeight: "bold",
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
  dropdownText: {
    fontSize: 16,
    color: "black",
  },
  dropdownTextActive: {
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
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },
  imageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
});
