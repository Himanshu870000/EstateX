import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import GlassmorphismEffect from "../../ReusableComponents/GlassmorphismEffect";
import FastImage from "react-native-fast-image";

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

const UpcomingEvents: React.FC = ({ eventList,onPressRegister }: any) => {
  
  const formatTime = (isoTime: string) => {
    const date = new Date(isoTime);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };
  const formatDate = (isoDate: string) => {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
};


  return (
    <View style={styles.container}>
      <FlatList
        data={eventList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row' }}>
              {/* <Imagepath.EVENT_IMAGE_SVG /> */}
              <Image source={{uri:item?.banner_image}} style={{height:80,width:80,borderRadius:12}}/>
              <Text style={styles.title}>{item.title}</Text>
            </View>
            <Text style={styles.description}>{item.description}</Text>

            <View style={{ marginTop: 30 }}>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Imagepath.CALENDAR_SVg />
                <Text style={styles.date}>
                  {formatDate(item.startDate)}  {formatTime(item?.startDate+ ' ' +item.start_time)} – {formatTime(item?.startDate+ ' ' +item.end_time)}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Imagepath.LOCATION_EVENT_SVG />
                <Text style={styles.location}>{item.location}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={()=>onPressRegister(item?.id)}
            >
              <Text style={styles.buttonText}>Register Now</Text>
            </TouchableOpacity>
          </Card>
        )}
      />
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
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
    marginLeft: 15,
    color: GlobalStyles.colors.Secondary_Blue
  },
  description: {
    fontSize: 14,
    marginBottom: 4,
    marginLeft: 95,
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
  buttonText: {
    color: GlobalStyles.colors.White,
    fontWeight: "bold",
  },
  
});
