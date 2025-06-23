import React from "react";
import { View, Text, StyleSheet } from "react-native";
import UpcomingEvents from "../components/Events/UpcomingEvents";
import Header from "../ReusableComponents/Header";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";

const EventScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Events</Text>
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
    fontWeight: "bold",
    marginBottom: 12,
    marginTop:30
  }
});
