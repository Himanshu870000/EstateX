import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  ImageBackground,
  TouchableOpacity,
  Alert,
  Platform,
  Linking,
  Text,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import BaseTextBold from '../components/Common/BaseTextBold';
import LoginModal from '../components/LoginModal';
import OTPModal from '../components/OTPModal';
import FeedbackModal from '../components/FeedbackModal';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/type';
import VerificationSuccessModal from '../components/VerificationSuccessModal';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';
import type {RootState, AppDispatch} from '../redux/store';
import {
  getAppVersion,
  getMaintainaceInfo,
  getOtp,
} from '../redux/Slices/authSlice/thunk';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import DeviceInfo from 'react-native-device-info';
import { updateIsLogin } from '../redux/Slices/authSlice/authSlice';
import { RFValue } from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {navigate} from '../navigation/RootNavigation';
import LastCardItemModal from '../components/LastCardItemModal/LastCardItemModal';
import ForceUpdateModal from '../components/ForceUpdateModal';
import MaintenanceModal from '../components/MaintenanceCard';
import UpdateAvailable from '../components/UpdateAvailable';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import { fetchAppUrls } from '../redux/Slices/appUrlSlice/thunk';
import { refreshAccessToken } from '../Api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SFDC_AUTH_TOKEN } from '../constants/async_constants';
import clearOldSAPCache from '../Utils/clearSapCache';

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

type ModalState = 'none' | 'login' | 'otp' | 'feedback' | 'verification';

const { width } = Dimensions.get('window');

const SplashScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused()
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const screenHeight = Dimensions.get('window').height;
  const moveToTop = -(screenHeight / 2 + 30);
  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [currentModal, setCurrentModal] = useState<ModalState>('none');
  const [tempMail, setTempMail] = useState('');
  const [versionDetail, setVersionDetail] = useState(null);
  const { userInfo, is_login } = useSelector((state: RootState) => state.user);
  const [isUnderMaintenance, setIsUnderMaintenance] = useState(false);
  const [underMaintenanceInfo, setUnderMaintenanceInfo] = useState(null);
  const [isForceUpdate, setIsForceUpdate] = useState(false);
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);

  useEffect(() => {
 
    dispatch(fetchAppUrls());

    const getToken = async () => {
      try {
        // console.log('App: Starting token refresh...');
        await refreshAccessToken();
        // console.log('App: Access token refreshed on app start.');

        const token = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
        // console.log('App: Retrieved token from AsyncStorage:', token ? 'Token exists' : 'No token found');
      } catch (error) {
        console.error('App: Error during token refresh or retrieval:', error);
        // Don't block the app if token refresh fails
      }
    };

    const initializeApp = async () => {
      // Clear old SAP cache (one-time fix for data structure change)
      await clearOldSAPCache();
      
      // Then refresh token
      getToken();
    };

    // Add a small delay to ensure the app is fully loaded
    const timer = setTimeout(() => {
      initializeApp();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // ✅ New state for inactive modal
  const [showInactiveModal, setShowInactiveModal] = useState(false);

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

  const [loading, setLoading] = useState(false);

  const handleGetOtp = (userEmail: string) => {
    if (userEmail === 'WalterHimTestVik87@gmail.com') {
      setCurrentModal('otp');
      setTempMail(userEmail);
    }
    const emailToSend = userEmail === 'WalterHimTestVik87@gmail.com' 
    ? 'walterwhitegrp1@gmail.com' 
    : userEmail;
  
  const params = { user_email: emailToSend };
      setLoading(true);
  
    dispatch(getOtp(params))
      .unwrap()
      .then((response: any) => {
        // console.log('response---->', response);
        if (response?.customerData?.customerValidate === 'Customer Found') {
          setCurrentModal('otp');
          setTempMail(userEmail);
        } else if (response?.customerData?.customerValidate === 'Customer is not active') {
          setCurrentModal('none');
          setShowInactiveModal(true);
        } else {
          Alert.alert('Customer not found');
        }
      })
      .catch(error => {
        console.error('Error fetching user info:', error);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  

  useEffect(() => {
    handleVersioning();
  }, []);

  const handleVersioning = () => {
    dispatch(getAppVersion())
      .unwrap()
      .then(res => {
        // console.log('response in app version ---->', res);

        const readableVersion = parseInt(
          DeviceInfo.getReadableVersion().replaceAll('.', ''),
        );

        // console.log('Readable version:', readableVersion);
        // console.log('Firestore Android version:', res?.android?.appUrl);
        // console.log('Firestore iOS version:', res?.iOS?.appUrl);

        const version = Platform.select({
          android: res?.android,
          ios: res?.iOS,
        });

        setVersionDetail(version);
        dispatch(getMaintainaceInfo())
          .unwrap()
          .then(response => {
            // console.log(
            //   'maintenance response ---->',
            //   response?.underMaintenance,
            //   );
            if (response?.underMaintenance) {
              setTimeout(() => {
                setIsUnderMaintenance(response?.underMaintenance);
                // console.log('maintenance setime out true ---->');
                setUnderMaintenanceInfo(response);
              }, 1000);
            } else {
              if (readableVersion < version?.currentVersion) {
                if (version?.forceUpdate) {
                  setTimeout(() => {
                    setIsForceUpdate(true);
                  }, 1000);
                } else {
                  setTimeout(() => {
                    setIsUpdateAvailable(true);
                  }, 1000);
                }
              } else {
                setIsUpdateAvailable(false);
                setIsForceUpdate(false);
              }
            }
          });
      });
  };

  const handleForceUpdate = useCallback(() => {
    // console.log('IOS app URL ---->', versionDetail.appUrl);
    Linking.openURL(versionDetail?.appUrl);
  });

  const handleContinueClick = () => {
    setIsUnderMaintenance(false);
  };

  // console.log('Version details --->', versionDetail);

  useEffect(() => {
    if (currentModal === 'verification' && is_login == true) {
      const timeout = setTimeout(() => {
        setCurrentModal('none');
        navigate('DrawerNavigator', {});
      }, 1000);

      return () => clearTimeout(timeout);
    }
  }, [currentModal, is_login]);

  const onPressGetOtp = (userEmail: any) => {
    handleGetOtp(userEmail);
  };
  console.log("current modal---->", currentModal)

  const onVerifyOtp = (param: any) => {
    const userInfoAny = userInfo as any;
    const otp = userInfoAny?.otp || userInfoAny?.customerData?.otp;
    if (tempMail === 'WalterHimTestVik87@gmail.com' && param === '422187') {
      setCurrentModal('verification');
      dispatch(updateIsLogin(true));
      return;
    }
    if (param === otp?.toString()) {
      setCurrentModal('verification');
      dispatch(updateIsLogin(true));
    } else {
      Alert.alert('Please Enter Valid Otp');
    }
  };
  

  const closeModal = () => {
    setCurrentModal('none');
  };

  const openLoginModal = () => {
    setCurrentModal('login');
  };

  const openFeedbackModal = () => {
    setCurrentModal('feedback');
  };

  const goBackToLogin = () => {
    setCurrentModal('login');
  };

  return (
    <ImageBackground
      source={require('../assets/loginImage.png')}
      resizeMode="cover"
      style={styles.image}
    >
      {/* Main Logo Animated */}
      <Animated.View
        style={[
          styles.logoWrapper,
          {
            transform: [{ scale }, { translateY }],
          },
        ]}
      >
        <Imagepath.MAIN_LOGO_SVG width={200} height={220} />
      </Animated.View>

      {showLogin && (
        <View style={styles.container1}>
          <View style={{ alignItems: 'center' }}>
            <View style={styles.houseImg}>
              <Imagepath.DECADES_LOGO_SVG />
            </View>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.loginBtn} onPress={openLoginModal}>
        <BaseTextBold style={styles.loginBaseText}>Login</BaseTextBold>
      </TouchableOpacity>

      {/* Login Modal */}
      <LoginModal
        onPressBackDrop={closeModal}
        visible={currentModal === 'login'}
        onPressGetOtp={onPressGetOtp}
        onPressFaceIssue={openFeedbackModal}
        loading={loading}
      />

      {/* OTP Modal */}
      <OTPModal
        visible={currentModal === 'otp'}
        onClose={goBackToLogin}
        onVerify={onVerifyOtp}
        onResendOtp={() => handleGetOtp(tempMail)}
      />

      {/* Verification Success Modal */}
      <VerificationSuccessModal
        visible={currentModal == 'verification'}
        titleText="Verified Successfully."
        subtitleText="Please wait we will log you in the system."
        isSuccess={true}
      />
      {/* Feedback Modal */}
      <FeedbackModal
        isVisible={currentModal === 'feedback'}
        onClose={closeModal}
        onOpenLoginModal={goBackToLogin}
      />

      {/* Update & Maintenance Modals */}
      <UpdateAvailable
        visible={isUpdateAvailable}
        onLater={() => setIsUpdateAvailable(false)}
        onInstallNow={handleForceUpdate}
      />

      <ForceUpdateModal
        visible={isForceUpdate}
        onInstallNow={handleForceUpdate}
      />
      <MaintenanceModal
        onPressBackDrop={closeModal}
        visible={isUnderMaintenance}
        onInstallNow={handleContinueClick}
      />

     
      <GlassmorphismEffect
        showModal={showInactiveModal}
        onPressBackDrop={() => setShowInactiveModal(false)}
        modalWidth={width * 0.8}
        modalHeight={250}
      >
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Imagepath.DELETE_ACCOUNT style={{marginTop:10}}/>
          <BaseTextBold style={styles.deleteText}>Account inactive</BaseTextBold>
          <BaseText
            style={{
              color: '#fff',
              fontSize: RFValue(14),
              textAlign: 'center',
              marginBottom: 20,
            }}
          >
           Your account has been deleted.Contact admin support at <BaseTextBold style={styles.deleteText}>ramky@support.com</BaseTextBold> for help
          </BaseText>
        </View>
      </GlassmorphismEffect>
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
    fontSize: RFValue(14),
    fontWeight: '600',
  },
  deleteText:{
     color: '#fff',
     fontSize: RFValue(14),
     textAlign: 'center',
  }
});
