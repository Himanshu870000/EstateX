import React, {useContext, useEffect, useState, useCallback} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Platform} from 'react-native';
import UpcomingEvents from '../components/Events/UpcomingEvents';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {useSelector} from 'react-redux';
import {useAppDispatch} from './SplashScreen';
import {getEvents, registerEvent} from '../redux/Slices/authSlice/thunk';
import SmartImage from '../components/Common/SmartImage';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import Imagepath from '../Utils/imagepath';
import { useFocusEffect } from '@react-navigation/native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import { RFValue } from "react-native-responsive-fontsize";
import CustomLoader from '../components/Common/CustomLoader';
import { ThemeContext } from '../theme/ThemeProvider';
import FastImage from 'react-native-fast-image';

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
  const {events, loading, userInfo} = useSelector((state: any) => state.user);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const registering = useSelector((state: any) => state.user.registerEventLoading);
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);
  

  useFocusEffect(
    React.useCallback(() => {
      // if (events.length === 0) {
        // console.log('dispatch')
        dispatch(getEvents());
      // }
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    dispatch(getEvents())
      .unwrap()
      .then(() => {
        setRefreshing(false);
      })
      .catch(() => {
        setRefreshing(false);
      });
  }, [dispatch]);

  const register_Event = (id: any) => {
    dispatch(
      registerEvent({
        eventId: id,
        userEmail: userInfo?.customerData?.matchedUser?.Email,
      }),
    )
      .unwrap()
      .then(response => {
        // console.log('response---->', response);
        if(response === "Your already registered for the event.") {
          Alert.alert("Registration update",`${response}`)
          return
        }
        setModalVisible(true);
      })
      .catch(error => {
        console.error('Error fetching user info:', error);
      });
  };

  return (
    <View style={styles.container}>
      <CustomLoader visible={registering} />
      <Text style={styles.heading}>Events</Text>
      {loading ? (
        renderShimmer()
      ) : events && (
        <UpcomingEvents
          eventList={events?.events}
          onPressRegister={(id: any) => register_Event(id)}
          onRefresh={onRefresh}
          refreshing={refreshing}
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
                    style={{
                      width: RFValue(70),
                      height: RFValue(70),
                      alignSelf: 'center',
                      marginBottom: RFValue(24),
                    }}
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

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.Light_Grey,
    padding: 16,
  },
  heading: {
    fontSize: RFValue(18),
    fontWeight: 'bold',
    marginBottom: Platform.OS === 'ios' ? 15 : 20,
    marginTop: -10,
    color:colors.text1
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
    marginHorizontal:15
  },
  modalButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 10,
    paddingHorizontal: 120,
    borderRadius: 50,
    alignSelf: 'center',
  },
  modalButtonText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: 'bold',
    width: '100%',
  },
});
