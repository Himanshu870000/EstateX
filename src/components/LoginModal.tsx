import React, {useEffect, useRef, useState} from 'react';
import {
  Modal,
  View,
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
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';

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
      <View style={styles.contentWrapper}>
        <View style={{justifyContent: 'center', alignItems: 'center'}}>
          <View style={styles.iconWrapper}>
            <Imagepath.PROFILE_ICON_SVG />
          </View>
          <BaseTextBold style={styles.title}>Welcome Back!</BaseTextBold>
          <BaseTextBold style={styles.subtitle}>
            Unlock the door to seamless experience
          </BaseTextBold>
        </View>
        <Animated.View
          style={[styles.animatedForm, {transform: [{translateY: slideAnim}]}]}>
          <TextInput
            placeholder="Enter Email"
            placeholderTextColor={GlobalStyles.colors.White}
            style={[
              styles.input,
              // emailError ? { borderColor: 'red', borderWidth: 1 } : {},
            ]}
            value={email}
            onChangeText={Text => {
              setEmail(Text);
              // if (!BaseText.trim()) {
              //   setEmailError('Email is required');
              // }
              //  else
              if (!validateEmail(Text)) {
                setEmailError('Please enter a valid email');
              } else setEmailError('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {
            <BaseText style={styles.errorBaseText}>
              {emailError && email ? emailError : ' '}
            </BaseText>
          }

          <TouchableOpacity style={styles.otpButton} onPress={onPressOtp}>
            <BaseText style={styles.otpBaseText}>{'Get OTP'}</BaseText>
          </TouchableOpacity>

          <TouchableOpacity onPress={onPressFaceIssue}>
            <BaseTextBold style={styles.helpBaseText}>Facing an issue?</BaseTextBold>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </GlassmorphismEffect>
  );
};

export default LoginModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000060',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrapper: {
    width: width * 0.85,
    alignItems: 'center',
  },
  animatedForm: {
    width: '100%',
    marginTop: 20,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    // backgroundColor: '#0b66db',

    alignItems: 'center',
    marginBottom: 12,
    marginTop: 28,
  },
  title: {
    fontSize: 22,
    marginBottom: 4,
    color: '#fff',
    marginTop: 30,
  
  },

  subtitle: {
    fontSize: 14,
    color: '#eee',
    textAlign: 'center',
    marginTop: 10,
  },
  input: {
    width: '80%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 45,
    marginBottom: 12,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 20,
  },
  otpButton: {
    width: '80%',
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 25,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 10,
  },
  otpBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 16,
    fontWeight: 'bold',
  },
  helpBaseText: {
    fontSize: 16,
    color: '#fff',
    textDecorationLine: 'underline',
    textAlign: 'center',
    marginTop: 20,
  },
  errorBaseText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
    alignSelf: 'flex-start',
    marginLeft: width * 0.075,
  },
});
