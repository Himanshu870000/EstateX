import React, {useEffect, useRef, useState} from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Alert,
} from 'react-native';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BaseTextBold from './Common/BaseTextBold';
import BaseText from './Common/BaseText';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const {height, width} = Dimensions.get('window');

const LoginModal = ({
  visible,
  onClose,
  onPressGetOtp,
  onPressFaceIssue,
  onPressBackDrop,
}: any) => {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 800,
        useNativeDriver: false,
      }).start(() => {
        onClose?.();
      });
    }
  }, [visible]);

  const validateEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };
  const onPressOtp = () => {
    if (email.trim() == '') {
      Alert.alert('Email is required');
    } else if (emailError == '') {
      onPressGetOtp(email);
    }
  };

  return (
    <GlassmorphismEffect
      showModal={visible}
      modalHandler={onClose}
      onPressBackDrop={onPressBackDrop}>
      <View style={{justifyContent: 'center', alignItems: 'center'}}>
        <Imagepath.PROFILE_ICON_SVG />
        <BaseTextBold style={styles.title}>Welcome Back!</BaseTextBold>
        <BaseTextBold style={styles.subtitle}>
          Unlock the door to seamless experience
        </BaseTextBold>
      </View>
      <TextInput
        placeholder="Enter Email"
        placeholderTextColor={GlobalStyles.colors.White}
        style={[styles.input]}
        value={email}
        onChangeText={text => {
          setEmail(text);
          if (!validateEmail(text)) {
            setEmailError('Please enter a valid email');
          } else setEmailError('');
        }}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {
        <Text style={styles.errorText}>
          {emailError && email ? emailError : ' '}
        </Text>
      }
      <TouchableOpacity style={styles.otpButton} onPress={onPressOtp}>
        <Text style={styles.otpText}>{'Get OTP'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onPressFaceIssue}>
        <BaseText style={styles.helpText}>Facing an issue?</BaseText>
      </TouchableOpacity>
    </GlassmorphismEffect>
  );
};

export default LoginModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrapper: {
    width: width * 0.85,
    alignItems: 'center',
  },

  iconWrapper: {},
  title: {
    fontSize: RFValue(22),
    color: GlobalStyles.colors.White,
    marginTop: 30,
  },

  subtitle: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 45,
    fontSize: RFValue(12),
    fontWeight: 'bold',
    marginTop: '15%',
  },
  otpButton: {
    width: '100%',
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 25,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  otpText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  helpText: {
    fontSize: RFValue(14),
    fontWeight: '600',
    color: GlobalStyles.colors.White,
    textDecorationLine: 'underline',
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    color: GlobalStyles.colors.Primary_Red,
    fontSize: RFValue(10),
    marginTop: 4,
    alignSelf: 'flex-start',
    marginLeft: width * 0.075,
  },
});
