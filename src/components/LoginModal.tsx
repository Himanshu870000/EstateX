import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';

const { height, width } = Dimensions.get('window');

const LoginModal = ({ visible, onClose, onPressGetOtp, onPressFaceIssue }: any) => {
  const slideAnim = useRef(new Animated.Value(height)).current;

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

  return (
        <GlassmorphismEffect showModal={visible} modalHandler={onClose}>
          <View style={styles.contentWrapper}>
            <View style={styles.iconWrapper}>
              <Imagepath.PROFILE_ICON_SVG />
            </View>
            <Text style={styles.title}>Welcome Back!</Text>
            <Text style={styles.subtitle}>Unlock the door to seamless experience</Text>

            <Animated.View style={[styles.animatedForm, { transform: [{ translateY: slideAnim }] }]}>
              <TextInput
                placeholder="Enter Email"
                placeholderTextColor={GlobalStyles.colors.White}
                style={styles.input}
              />

              <TouchableOpacity style={styles.otpButton} onPress={onPressGetOtp}>
                <Text style={styles.otpText}>Get OTP</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={onPressFaceIssue}>
                <Text style={styles.helpText}>Facing an issue?</Text>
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
    backgroundColor: '#0b66db',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    marginTop:28
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#fff',
    marginTop:30
  },

  subtitle: {
    fontSize: 14,
    color: '#eee',
    textAlign: 'center',
    marginTop:10
  },
  input: {
    width: '80%',
    backgroundColor:'rgba(255,255,255,0.2)',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 45,
    marginBottom: 12,
    fontSize: 14,
    fontWeight:'bold',
    marginTop:20
  },
  otpButton: {
    width: '80%',
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 25,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    marginTop:10
  },
  otpText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 16,
    fontWeight: 'bold',
  },
  helpText: {
    fontSize: 14,
    color: '#fff',
    textDecorationLine: 'underline',
    textAlign: 'center',
    marginTop:20
  },
});
