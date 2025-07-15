import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  ImageBackground,
  TouchableOpacity,
  Alert,
  AppState,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import BaseTextBold from '../components/Common/BaseTextBold';
import HomeScreen from './HomeScreen';
import LoginModal from '../components/LoginModal';
import OTPModal from '../components/OTPModal';
import FeedbackModal from '../components/FeedbackModal';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import VerificationSuccessModal from '../components/VerificationSuccessModal';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';
import type {RootState, AppDispatch} from '../redux/store';
import {getOtp} from '../redux/Slices/authSlice/thunk';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {updateIsLogin} from '../redux/Slices/authSlice/authSlice';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';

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
  const [tempMail, setTempMail] = useState('');

  const {userInfo, is_login} = useSelector((state: AppState) => state.user);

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

  const handleGetOtp = (userEmail: string) => {
    const params = {
      user_email: userEmail, //'dhayalan2531@gmail.com',
    };
    dispatch(getOtp(params))
      .unwrap()
      .then((response: any) => {
        console.log('response---->', response);
        if (response?.customerData?.customerValidate == 'Customer Found') {
          setShowOTP(true);
          setShowLoginModal(false);
        } else {
          Alert.alert(response?.customerData?.customerValidate);
        }
      })
      .catch(error => {
        console.error('Error fetching user info:', error);
      });
  };

  useEffect(() => {
    if (verificationModal && is_login == true) {
      const timeout = setTimeout(() => {
        setVerificationModal(false);
        navigation.navigate('DrawerNavigator');
      }, 1000);

      return () => clearTimeout(timeout); // Cleanup
    }
  }, [verificationModal]);

  const onPressGetOtp = (userEmail: any) => {
    handleGetOtp(userEmail);
    setTempMail(userEmail);
    // setShowOTP(true);
  };
  const onVerifyOtp = (param: any) => {
    const {otp} = userInfo?.customerData;
    console.log(param, otp.toString());
    if (param === otp.toString()) {
      setShowLogin(false);
      setShowOTP(false);
      setShowLoginModal(false);
      setFeedModalVisible(false);
      setVerificationModal(true);
      dispatch(updateIsLogin(true));
    } else {
      Alert.alert('Please Enter Valid Otp');
    }
  };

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
        <Imagepath.MAIN_LOGO_SVG width={200} height={220} />
      </Animated.View>

      {showLogin && (
        <View style={styles.container1}>
          <View style={{alignItems: 'center'}}>
            <View style={styles.houseImg}>
              <Imagepath.DECADES_LOGO_SVG />
            </View>
            <View style={styles.contactWrapper}>
              <BaseTextBold style={styles.contact}>
                customer.support@ramky.com
              </BaseTextBold>
              <BaseTextBold style={styles.contact}>+91 9100434848</BaseTextBold>
            </View>
          </View>
        </View>
      )}
      <TouchableOpacity
        style={styles.loginBtn}
        onPress={() => setShowLoginModal(true)}>
        <BaseTextBold style={styles.loginBaseText}>Login</BaseTextBold>
      </TouchableOpacity>
      <LoginModal
        onPressBackDrop={() => setShowLoginModal(false)}
        visible={showLoginModal}
        onPressGetOtp={(param: any) => onPressGetOtp(param)}
        onPressFaceIssue={() => {
          setShowLoginModal(false);
          setFeedModalVisible(true);
        }}
      />

      <OTPModal
        visible={showOTP}
        onClose={() => {
          setShowOTP(false);
          setShowLoginModal(true);
        }}
        onVerify={(param: any) => onVerifyOtp(param)}
        onResendOtp={() => handleGetOtp(tempMail)}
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
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
  },
  loginBtn: {
    backgroundColor: GlobalStyles.colors.White,
    borderWidth: 1,
    borderRadius: 30,
    height: 48,
    width: '50%',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    position: 'absolute',
    bottom: 20,
    borderColor: GlobalStyles.colors.White,
  },
  loginBaseText: {
    fontSize: RFValue(16),
    fontWeight: '600',
  },
});
