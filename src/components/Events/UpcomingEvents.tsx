import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import GlassmorphismEffect from "../../ReusableComponents/GlassmorphismEffect";
import FastImage from "react-native-fast-image";
import BaseText from "../Common/BaseText";

type Event = {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
};

const eventData: Event[] = [
  {
    id: "1",
    title: "Real Estate Summit 2025",
    description: "Join top industry experts for insights on the latest trends.",
    date: "March 15, 2025",
    location: "Hi-Tech City, Hyderabad",
  },
];

const UpcomingEvents: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.container}>
      <FlatList
        data={eventData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row' }}>
              <Imagepath.EVENT_IMAGE_SVG />
              <BaseText style={styles.title}>{item.title}</BaseText>
            </View>
            <BaseText style={styles.description}>{item.description}</BaseText>

            <View style={{ marginTop: 30 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Imagepath.CALENDAR_SVg />
                <BaseText style={styles.date}>{item.date}</BaseText>
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Imagepath.LOCATION_EVENT_SVG />
                <BaseText style={styles.location}>{item.location}</BaseText>
              </View>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={() => setModalVisible(true)}
            >
              <BaseText style={styles.buttonBaseText}>Register Now</BaseText>
            </TouchableOpacity>
          </Card>
        )}
      />

      {/* Glassmorphism Success Modal */}
      <GlassmorphismEffect
        showModal={modalVisible}
        modalHandler={() => setModalVisible(false)}
      >
        {/* ✅ Render GIF properly */}
        <FastImage
          source={Imagepath.EVENT_CALENDAR_GIF}
          style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
        />
        <BaseText style={styles.modalTitle}>Registration Complete</BaseText>
        <BaseText style={styles.modalBaseText}>
          Congratulations! You are registered for the event. Please find the
          event details on your registered email ID.
        </BaseText>
        <TouchableOpacity
          style={styles.modalButton}
          onPress={() => setModalVisible(false)}
        >
          <BaseText style={styles.modalButtonBaseText}>Close</BaseText>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </View>
  );
};

export default UpcomingEvents;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 4,
    marginLeft: 15,
    color:GlobalStyles.colors.Secondary_Blue
  },
  description: {
    fontSize: 14,
    marginBottom: 4,
    marginLeft: 80,
    marginTop: -35,
  },
  date: {
    fontSize: 14,
    marginBottom: 10,
  },
  location: {
    fontSize: 14,
    marginBottom: 10,
  },
  button: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 10,
    paddingHorizontal: 100,
    borderRadius: 50,
    alignSelf: "center",
    marginBottom: 20,
    marginTop: 30,
  },
  buttonBaseText: {
    color: GlobalStyles.colors.White,
    fontWeight: "bold",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    BaseTextAlign: "center",
    marginTop: 20,
    marginBottom: 12,
    color: "#fff",
  },
  modalBaseText: {
    fontSize: 14,
    color: "#fff",
    BaseTextAlign: "center",
    marginBottom: 20
  },
  modalButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 10,
    paddingHorizontal: 100,
    borderRadius: 50,
    alignSelf: "center",
  },
  modalButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: "bold",
  },
});
