import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import UpcomingEvents from "../components/Events/UpcomingEvents";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import BaseText from "../components/Common/BaseText";
import BaseTextBold from "../components/Common/BaseTextBold";

const EventScreen: React.FC = () => {
  const dispatch = useDispatch();
  const [eventList, setEventList] = useState([])
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    geEtventList();
  }, [])

  const geEtventList = () => {
    dispatch(getEvents())
      .unwrap()
      .then(response => {
        console.log('response---->', response);
        setEventList(response?.events)
      })
      .catch(error => {
        console.error('Error fetching user info:', error);
      });
  }

  const register_Event = (id:any) => {
    dispatch(registerEvent({
      eventId: "a1kIn000000M4EcIAK",
      userEmail: "dhayalan2531@gmail.com"
    }))
      .unwrap()
      .then(response => {
        console.log('response---->', response);
        setModalVisible(true)
        // if (response?.customerData?.customerValidate == "Customer Found") {
        //   setShowOTP(true);
        //   setShowLoginModal(false);
        // }
        // else {
        //   Alert.alert(response?.customerData?.customerValidate)
        // }
      })
      .catch(error => {
        console.error('Error fetching user info:', error);
      });
  }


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
    marginTop: 30
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 12,
    marginTop:30
  }
});
