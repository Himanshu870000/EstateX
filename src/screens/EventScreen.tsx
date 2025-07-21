import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert} from 'react-native';
import UpcomingEvents from '../components/Events/UpcomingEvents';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {useSelector} from 'react-redux';
import {useAppDispatch} from './SplashScreen';
import {getEvents, registerEvent} from '../redux/Slices/authSlice/thunk';
import FastImage from 'react-native-fast-image';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import Imagepath from '../Utils/imagepath';
import { useFocusEffect } from '@react-navigation/native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import { RFValue } from "react-native-responsive-fontsize";

const renderShimmer = () => (
  <View>
    {[...Array(3)].map((_, i) => (
      <ShimmerPlaceholder
        key={i}
        LinearGradient={LinearGradient}
        style={{
          marginHorizontal: 20,
          marginBottom: 16,
          height: 200,
          borderRadius: 8,
          width: '90%',
        }}
        shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
      />
    ))}
  </View>
);


const EventScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const events = useSelector((state: any) => state.user.events);
  const loading = useSelector((state: any) => state.user.loading);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      // if (events.length === 0) {
        console.log('dispatch')
        dispatch(getEvents());
      // }
    }, [])
  );

  const register_Event = (id: any) => {
    dispatch(
      registerEvent({
        eventId: id,
        userEmail: 'dhayalan2531@gmail.com',
      }),
    )
      .unwrap()
      .then(response => {
        console.log('response---->', response);
        if(response === "This customer is already registered for the event.") {
          Alert.alert("Registration update",`${response}`)
          return
        }
        setModalVisible(true);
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
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Events</Text>
      {loading ? (
        renderShimmer()
      ) : events && (
        <UpcomingEvents
          eventList={events?.events}
          onPressRegister={(id: any) => register_Event(id)}
        />
      )}

      {/* Glassmorphism Success Modal */}
      <GlassmorphismEffect
        showModal={modalVisible}
        modalHandler={() => setModalVisible(false)}
        onPressBackDrop={() => {}}>
        {/* ✅ Render GIF properly */}
        <FastImage
          source={Imagepath.EVENT_CALENDAR_GIF}
          style={{width: 80, height: 80, alignSelf: 'center', marginBottom: 20}}
        />
        <Text style={styles.modalTitle}>Registration Complete</Text>
        <Text style={styles.modalText}>
          Congratulations! You are registered for the event. Please find the
          event details on your registered email ID.
        </Text>
        <TouchableOpacity
          style={styles.modalButton}
          onPress={() => setModalVisible(false)}>
          <Text style={styles.modalButtonText}>Close</Text>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </View>
  );
};

export default EventScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    padding: 16,
  },
  heading: {
    fontSize: RFValue(18),
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 30,
  },
  modalTitle: {
    fontSize: RFValue(18),
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 12,
    color: GlobalStyles.colors.White,
  },
  modalText: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 10,
    paddingHorizontal: 100,
    borderRadius: 50,
    alignSelf: 'center',
  },
  modalButtonText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: 'bold',
  },
});
