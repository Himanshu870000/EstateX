import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import FastImage from "react-native-fast-image";
import GlassmorphismEffect from "../../ReusableComponents/GlassmorphismEffect";
import BackButton from "../../ReusableComponents/BackButton";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import { useNavigation } from "@react-navigation/native";

const propertyDetails: string[] = [
  "Ramky One Odyssey",
  "2nd Phase, 4th cross, 16th Main Rd, KSRTC Layout, Karnataka 560009",
  "2 BHK",
];

type QueryItem = {
  label: number;
  value: string;
};

const query: QueryItem[] = [
  {
    label: 1,
    value:
      "How would you rate the overall condition and appearance of the property?",
  },
  {
    label: 2,
    value:
      "Did the property meet your expectations based on the listing?",
  },
  {
    label: 3,
    value: "Were you satisfied with the location and neighborhood?",
  },
  {
    label: 4,
    value:
      "Were your questions and concerns addressed adequately during the visit?",
  },
  {
    label: 5,
    value:
      "How likely are you to consider this property further or recommend it to others based on your visit experience?",
  },
];

const FeedBack: React.FC = () => {
  const [ratings, setRatings] = useState<{ [key: number]: number }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const handleRating = (label: number, star: number) => {
    setRatings((prev) => ({ ...prev, [label]: star }));
  };

  const handleSubmit = () => {
    console.log("Ratings submitted:", ratings);
    setIsSubmitted(true);
  };

  const handleContinue = () => {
    setIsSubmitted(false);
    console.log("Continue pressed");
  };

  return (
    <View style={styles.mainContainer}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Feedback Form</Text>
        <Text style={styles.paragraph}>
          Your feedback is essential to help us continually improve our services. Please take a moment to share your thoughts with us.
        </Text>
        <Text style={styles.subHeading}>Property Details</Text>
        <Card>
          <View style={styles.row}>
            <View style={styles.buildingIcon}>
              <Imagepath.BUILDING_01_SVG width={100} height={100} />
            </View>
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailTextBold}>{propertyDetails[0]}</Text>

              <View style={styles.iconRow}>
                <Imagepath.LOCATION_01_svg style={styles.inlineIcon} />
                <Text style={styles.detailText}>{propertyDetails[1]}</Text>
              </View>

              <View style={styles.iconRow}>
                <Imagepath.HOME_SVG style={styles.inlineIcon} />
                <Text style={styles.detailText}>{propertyDetails[2]}</Text>
              </View>
            </View>
          </View>
        </Card>

        {query.map((q) => (
          <View key={q.label} style={styles.queryBlock}>
            <View style={styles.queryRow}>
              <Text style={styles.queryLabel}>{q.label}.</Text>
              <Text style={styles.queryValue}>{q.value}</Text>
            </View>
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((star) => {
                const currentRating = ratings[q.label] || 0;
                let StarComponent;

                if (star <= currentRating) {
                  StarComponent = <Imagepath.FEEDBACK_STAR style={styles.starIcon} />;
                } else if (currentRating > 0 && star > currentRating) {
                  StarComponent = <Imagepath.GREY_STAR style={styles.starIcon} />;
                } else {
                  StarComponent = <Imagepath.BLACK_STAR style={styles.starIcon} />;
                }

                return (
                  <TouchableOpacity key={star} onPress={() => handleRating(q.label, star)}>
                    {StarComponent}
                  </TouchableOpacity>
                );
              })}
            </View>


          </View>
        ))}

        <View style={{ height: 80 }} />
      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <Text style={styles.submitText}>Submit</Text>
        </TouchableOpacity>
      </View>

      <GlassmorphismEffect
        showModal={isSubmitted}
        modalHandler={handleContinue}
        onPressBackDrop={handleContinue} 
      >
        <FastImage
          source={Imagepath.SUCCESS_VISIT_GIF}
          style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
        />
        <Text style={styles.thankHeading}>Thanks for your Feedback!</Text>
        <Text style={styles.thankSubtext}>
          Thank you for sharing your feedback with Ramky Estates.
        </Text>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </View>
  );
};

export default FeedBack;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  container: {
    padding: 16,
    paddingBottom: 0,
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop:50
  },
  paragraph: {
    fontSize: 14,
    color: "#555",
    marginBottom: 16,
  },
  subHeading: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: GlobalStyles.colors.White,
  },
  buildingIcon: {
    marginRight: 12,
    marginTop: 4,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailTextBold: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
    fontWeight: "bold",
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  inlineIcon: {
    width: 16,
    height: 16,
    marginRight: 8,
    marginTop: 2,
  },
  detailText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
  },
  queryBlock: {
    marginBottom: 20,
  },
  queryRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  queryLabel: {
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 6,
    width: 20,
  },
  queryValue: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  starRow: {
    flexDirection: "row",
    paddingLeft: 26,
    marginTop: 4,
  },
  starIcon: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  buttonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  submitButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 50,
    width: "100%",
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  thankHeading: {
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 12,
    color: GlobalStyles.colors.White,
  },
  thankSubtext: {
    fontSize: 16,
    textAlign: "center",
    color: GlobalStyles.colors.White,
    marginBottom: 20,
  },
  continueButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 10,
    paddingHorizontal: 85,
    borderRadius: 30,
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 1,
  },
  continueText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 16,
    fontWeight: "600",
  },
});
