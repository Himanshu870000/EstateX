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
import BaseTextBold from "../Common/BaseTextBold";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";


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
              <BaseTextBold style={styles.title}>{item.title}</BaseTextBold>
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
              <BaseTextBold style={styles.buttonBaseText}>Register Now</BaseTextBold>
            </TouchableOpacity>
          </Card>
        )}
      />


      <GlassmorphismEffect
        showModal={modalVisible}
        modalHandler={() => setModalVisible(false)}
  
      >
        
        <FastImage
          source={Imagepath.EVENT_CALENDAR_GIF}
          style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
        />
        <BaseTextBold style={styles.modalTitle}>Registration Complete</BaseTextBold>
        <BaseText style={styles.modalBaseText}>
          Congratulations! You are registered for the event. Please find the
          event details on your registered email ID.
        </BaseText>
        <TouchableOpacity
          style={styles.modalButton}
          onPress={() => setModalVisible(false)}
        >
          <BaseTextBold style={styles.modalButtonBaseText}>Close</BaseTextBold>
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
    fontSize: RFValue(17),
    marginBottom: 4,
    marginLeft: 15,
    color:GlobalStyles.colors.Secondary_Blue
  },
  description: {
    fontSize: RFValue(14),
    marginBottom: 4,
    marginLeft: 80,
    marginTop: -35,
    color:GlobalStyles.colors.Dark_Grey
  },
  date: {
    fontSize: RFValue(14),
    marginBottom: 10,
  },
  location: {
    fontSize: RFValue(14),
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
  },
  modalTitle: {
    fontSize: RFValue(20),
    textAlign: "center",
    marginTop: 20,
    marginBottom: 12,
    color: GlobalStyles.colors.White,
  },
  modalBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.White,
    textAlign: "center",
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
    color: GlobalStyles.colors.Dark_Blue
  },
});
