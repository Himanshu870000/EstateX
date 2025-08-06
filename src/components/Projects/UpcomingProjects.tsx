import React, { useState,useContext } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
} from "react-native";
import BackButton from "../../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import BaseText from "../Common/BaseText";
import BaseTextBold from "../Common/BaseTextBold";
import EmptyList from "../../ReusableComponents/EmptyList"; 
import { RFValue } from "react-native-responsive-fontsize";
import { useSelector } from "react-redux";
import { ThemeContext } from '../../theme/ThemeProvider';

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
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const {projects} = useSelector((state: any) => state.user);

  console.log(projects);

    const { colors } = useContext(ThemeContext);
    const styles = style(colors);



  

  const renderItem = ({ item, index }: any) => {
    const isExpanded = expandedIndex === index;

    return (
      <Card key={index} style={styles.card}>
        <View>
          <Image
          source={{uri:item?.banner_image_url}}
          style={{width:'100%', height:125,borderRadius:12}}
          />
          <BaseTextBold style={styles.title}>{item?.project_Name}</BaseTextBold>

          {!isExpanded ? (
            <View style={styles.locationAndReadMore}>
              <View style={styles.locationRow}>
                { colors?.currentTheme=='light' ?<Imagepath.LOCATION_EVENT_SVG />:<Imagepath.LOCATION_WHITE_SVG/>}
                <BaseText style={styles.location}>{item?.city}</BaseText>
              </View>
              <TouchableOpacity onPress={() => setExpandedIndex(index)}>
                <BaseTextBold style={styles.readToggle}>Read More</BaseTextBold>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.locationRow}>
                <Imagepath.LOCATION_EVENT_SVG />
                <BaseText style={styles.location}>{item.city}</BaseText>
              </View>
              <BaseText style={styles.description}>{item.description}</BaseText>
              <View style={styles.readToggleContainer}>
                <TouchableOpacity onPress={() => setExpandedIndex(null)}>
                  <BaseTextBold style={styles.readToggle}>Read Less</BaseTextBold>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Card>
    ); 
  };

  return (
    <View style={styles.fullScreen}>
      <BackButton onPress={() => navigation.goBack()} />
      <FlatList
        data={projects?.upcoming_projects || []} // Replace with API response in real case
        renderItem={renderItem}
        keyExtractor={(_, index) => index.toString()}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <BaseTextBold style={styles.heading}>Upcoming Projects</BaseTextBold>
        }
        ListEmptyComponent={
          <EmptyList
            title="No Upcoming Projects"
            description="There are no upcoming projects at the moment. Please check back soon for new launches."
            SvgIcon={Imagepath.UpcomingProject}
          />
        }
      />
    </View>
  );
};

export default UpcomingProjects;

const style = (colors: any) => StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  heading: {
    marginTop: 80,
    marginBottom: 20,
    marginLeft: 4,
    fontSize: RFValue(18),
    color:colors.text
  },
  card: {
    marginBottom: 8,
    padding: 14,
    borderRadius: 10,
    backgroundColor:colors.Light_Grey,
    borderColor:colors.card,
    borderWidth:1
  },
  title: {
    fontSize: RFValue(14),
    marginTop: 12,
    color:colors.text
  },
  locationAndReadMore: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  location: {
    fontSize: RFValue(12),
    color:colors.text2,
    marginLeft: 6,
  },
  readToggle: {
    color: GlobalStyles.colors.Primary_Blue,
    fontSize: RFValue(12),
    paddingBottom: 1,
  },
  readToggleContainer: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  description: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Gray,
    lineHeight: 20,
    marginTop: 4,
  },
});
