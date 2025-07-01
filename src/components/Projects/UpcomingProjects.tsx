import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import BackButton from "../../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";

const data = [
  {
    Image: <Imagepath.BUILDING_3_SVG />,
    title: "Ramky Nextown",
    location: "Hyderabad",
    description:
      "Ramky Nextown, a large and pristine gated community in Isnapur is designed to cater to your refined lifestyle choices. This splendid gated community offers spacious 2BHK apartments, starting from ₹ 55 Lacs only, near Patancheru. Loaded with top-class amenities, vibrant landscapes, seamless connectivity, and a delightful clubhouse at extremely affordable pricing, Ramky Nextown provides you with the best of both worlds.",
  },
  {
    Image: <Imagepath.BUILDING_4_SVG />,
    title: "Ramky Krystal Villas",
    location: "Visakhapatnam",
    description:
      "Ramky Krystal Villas brings elegant and contemporary villa living to the city of destiny. It features top-tier amenities, serene surroundings, and modern architecture tailored to deliver a luxurious lifestyle.",
  },
];

const UpcomingProjects = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <View>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView style={styles.container}>
        <Text style={styles.heading}>Upcoming Projects</Text>
        {data.map((item, index) => {
          const isExpanded = expandedIndex === index;

          return (
            <Card key={index} style={styles.card}>
              <View>
                {item.Image}
                <Text style={styles.title}>{item.title}</Text>

                {!isExpanded ? (
                  <View style={styles.locationAndReadMore}>
                    <View style={styles.locationRow}>
                      <Imagepath.LOCATION_EVENT_SVG />
                      <Text style={styles.location}>{item.location}</Text>
                    </View>
                    <TouchableOpacity onPress={() => setExpandedIndex(index)}>
                      <Text style={styles.readToggle}>Read More</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View>
                    <View style={styles.locationRow}>
                      <Imagepath.LOCATION_EVENT_SVG />
                      <Text style={styles.location}>{item.location}</Text>
                    </View>
                    <Text style={styles.description}>{item.description}</Text>
                    <View style={styles.readToggleContainer}>
                      <TouchableOpacity onPress={() => setExpandedIndex(null)}>
                        <Text style={styles.readToggle}>Read Less</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default UpcomingProjects;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    backgroundColor: "#F5F5F5",
  },
  heading: {
    marginTop: 80,
    marginBottom: 20,
    marginLeft: 4,
    fontSize: 20,
    fontWeight: "bold",
  },
  card: {
    marginBottom: 8,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 12,
  },
  locationAndReadMore: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center", // ensures vertical alignment
    marginTop: 10,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  location: {
    fontSize: 14,
    color: "#555",
    marginLeft: 6,
  },
  readToggle: {
    color: GlobalStyles.colors.Primary_Blue,
    fontWeight: "bold",
    fontSize: 14,
    paddingBottom: 1, // fine-tune vertical alignment
  },
  readToggleContainer: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  description: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
    marginTop: 4,
  },
});
