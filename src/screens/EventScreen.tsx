import React from "react";
import { View,StyleSheet } from "react-native";
import UpcomingEvents from "../components/Events/UpcomingEvents";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import BaseText from "../components/Common/BaseText";
import BaseTextBold from "../components/Common/BaseTextBold";

const EventScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <BaseTextBold style={styles.heading}>Events</BaseTextBold>
      <UpcomingEvents />
    </View>
  );
};

export default EventScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    padding: 16
  },
  heading: {
    fontSize: 20,
    marginBottom: 12,
    marginTop:30
  }
});
