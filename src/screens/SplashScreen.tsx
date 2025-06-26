import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  ImageBackground,
  Text,
  TouchableOpacity,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import HomeScreen from './HomeScreen';
import LoginModal from '../components/LoginModal';
import OTPModal from '../components/OTPModal';
import FeedbackModal from '../components/FeedbackModal';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import VerificationSuccessModal from '../components/VerificationSuccessModal';
import Imagepath from '../Utils/imagepath';
import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';
import type {RootState, AppDispatch} from '../redux/store';
import {getOtp} from '../redux/Slices/authSlice/thunk';
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

const SplashScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();

  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const screenHeight = Dimensions.get('window').height;
  const moveToTop = -(screenHeight / 2 + 30); // Move to ~top (adjust 100 for log height offset)
  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [feedModalVisible, setFeedModalVisible] = useState<boolean>(false);
  const [verificationModal, setVerificationModal] = useState<boolean>(false);
  const [showOTP, setShowOTP] = useState(false);

  useEffect(() => {
    setTimeout(() => setShowLogin(true), 800);

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0.7,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: moveToTop,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start();
    }, 1000);
  }, []);

  const handleGetOtp = () => {
    const params = {
      user_email: 'dhayalan2531@gmail.com',
    };

    dispatch(getOtp(params))
      .unwrap()
      .then(response => {
        console.log('response---->', response);
        setShowOTP(true);
      })
      .catch(error => {
        console.error('Error fetching user info:', error);
      });
  };

  useEffect(() => {
    if (verificationModal) {
      const timeout = setTimeout(() => {
        setVerificationModal(false);
        navigation.navigate('Home');
      }, 1000);

      return () => clearTimeout(timeout); // Cleanup
    }
  }, [verificationModal]);

  return (
    <ImageBackground
      source={require('../assets/loginImage.png')}
      resizeMode="cover"
      style={styles.image}>
      {/* Main Logo Animated */}
      <Animated.View
        style={[
          styles.logoWrapper,
          {
            transform: [{scale}, {translateY}],
          },
        ]}>
        <Imagepath.MAIN_LOGO_SVG width={200} height={120} />
      </Animated.View>

      {showLogin && (
        <View style={styles.container1}>
          <View style={{alignItems: 'center'}}>
            <View style={styles.houseImg}>
              <Imagepath.DECADES_LOGO_SVG />
            </View>
            <View style={styles.contactWrapper}>
              <Text style={styles.contact}>customer.support@ramky.com</Text>
              <Text style={styles.contact}>+91 9100434848</Text>
            </View>
          </View>
        </View>
      )}
      <TouchableOpacity
        style={styles.loginBtn}
        onPress={() => setShowLoginModal(true)}>
        <Text style={styles.loginText}>Login</Text>
      </TouchableOpacity>
      <LoginModal
        visible={showLoginModal}
        onPressGetOtp={() => handleGetOtp()}
        onPressFaceIssue={() => {
          setShowLoginModal(false);
          setFeedModalVisible(true);
        }}
      />

      <OTPModal
        visible={showOTP}
        onClose={() => setShowOTP(false)}
        onVerify={() => {
          setShowLogin(false);
          setShowOTP(false);
          setShowLoginModal(false);
          setFeedModalVisible(false);
          setVerificationModal(true);
          // navigation.navigate("Home")
          // Navigate or validate OTP
        }}
      />
      <VerificationSuccessModal visible={verificationModal} />
      <FeedbackModal
        isVisible={feedModalVisible}
        onClose={() => setFeedModalVisible(false)}
      />
    </ImageBackground>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  image: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoWrapper: {
    width: 200,
    height: 200,
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container1: {
    alignItems: 'center',
    position: 'absolute',
    top: 50,
    height: '70%',
  },
  houseImg: {
    width: '100%',
    height: 200,
    marginTop: 100,
    resizeMode: 'contain',
  },
  contactWrapper: {
    marginTop: -85,
    alignItems: 'center',
  },
  contact: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  loginBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 50,
    marginTop: 30,
    position: 'absolute',
    bottom: 20,
    borderColor: '#fff',
  },
  loginText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
