import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import Imagepath from "../../Utils/imagepath";
import Card from "../../ReusableComponents/Card";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";

const data = [
  {
    image: <Imagepath.BUILDING_1_SVG />,
    title: "Ramky One Odyssey",
    content:
      "Ramky One Odyssey is an exclusive edifice of 36 floors de...",
  },
  {
    image: <Imagepath.BUILDING_2_SVG />,
    title: "Ramky One Orion",
    content:
      "Ramky One Orion is a combination of next-gen design,...",
  },
];

const ProjectList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Construction Updates</Text>
        <View style={styles.upcomingCard}>
          <Image
            source={require("../../assets/SVGImages/Projects/upcoming.png")}
            style={styles.overlappedImage}
          />

          <LinearGradient
            colors={["#02468F", "#260CCB", "#0063CD"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientContainer}
          >
            <TouchableOpacity style={styles.viewButton} onPress={()=>navigation.navigate('UpcomingProjects')}>
              <Text style={styles.viewButtonText}>View Projects</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* Remaining Cards */}
        {data.map((item, index) => (
          <Card key={index}>
            <View>
              {item.image}
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.content}>{item.content}</Text>
              <View style={styles.arrowContainer}>
                <TouchableOpacity
                  onPress={() => navigation.navigate("ProjectUpdates")}
                >
                  <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25} />
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProjectList;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
  },
  heading: {
    marginTop: 30,
    fontSize: 20,
    marginLeft: 10,
    fontWeight: "bold",
    
  },
  upcomingCard: {
    flexDirection: "row",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 30,
    height: 140,
    position: "relative",
    },
  overlappedImage: {
    position: "absolute",
    width: 215,        
    height: 220,        
    resizeMode: "contain",
    top:-25,             
    left: 0,            
    zIndex: 2,
    right:0,
    
  },
  gradientContainer: {
    marginLeft: "auto",
    width: 220,
    justifyContent: "center",
    alignItems: "center",
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    height: "90%",
    zIndex: 1,
    bottom:-25,
    
  },
  viewButton: {
    backgroundColor: "transparent",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#fff",
    marginLeft:60
  },
  viewButtonText: {
    color: "#fff",
    fontWeight: "600",
    
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 8,
  },
  content: {
    fontSize: 16,
    color: "#444",
    marginTop: 4,
  },
  arrowContainer: {
    alignSelf: "flex-end",
    marginTop: -40,
    left:10

  },
});
