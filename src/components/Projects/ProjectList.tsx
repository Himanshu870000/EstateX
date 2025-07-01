import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import Imagepath from "../../Utils/imagepath";
import Card from "../../ReusableComponents/Card";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import { useDispatch } from "react-redux";
import { getProjects } from "../../redux/Slices/authSlice/thunk";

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
  const [projects, setProjects]=useState<any>([]);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const dispatch=useDispatch();

    useEffect(()=>{
      geProject()
    },[])

    
      const geProject = () => {
        dispatch(getProjects())
          .unwrap()
          .then(response => {
            console.log('response---->', response);
            setProjects(response)
          })
          .catch(error => {
            console.error('Error fetching user info:', error);
          });
      };

  return (
    <SafeAreaView>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Construction Updates</Text>
         <View style={styles.cardContainer}>
      {/* Left Side with Image */}
      <ImageBackground
        source={{ uri: 'https://i.imgur.com/zYj6GzP.png' }} // Replace with your image URL
        style={styles.leftContainer}
        imageStyle={styles.leftImage}
      >
        <Text style={styles.leftText}>Upcoming Projects</Text>
      </ImageBackground>

      {/* Right Side with Angled Gradient */}
      <View style={styles.rightContainer}>
        <LinearGradient
          colors={['#1e3c72', '#2a5298']}
          style={styles.gradient}
        >
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>View Projects</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Diagonal Cut Overlay */}
        <View style={styles.diagonalOverlay} />
      </View>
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
    fontWeight: "bold",
    
  },
  upcomingCard: {
    flexDirection: "row",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 20,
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
  cardContainer: {
    flexDirection: 'row',
    width: '90%',
    height: 120,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    alignSelf: 'center',
    elevation: 5,
  },
  leftContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 10,
    resizeMode:'cover'
  },
  leftImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  leftText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rightContainer: {
    width: '50%',
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    borderColor: '#fff',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  diagonalOverlay: {
    position: 'absolute',
    left: -60,
    top: 0,
    width: 120,
    height: 120,
    backgroundColor: '#fff',
    transform: [{ rotate: '-45deg' }],
  },

});
