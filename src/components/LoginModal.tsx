import React, {useState} from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BaseTextBold from './Common/BaseTextBold';
import BaseText from './Common/BaseText';
import { RFValue } from "react-native-responsive-fontsize";

const {height, width} = Dimensions.get('window');

const LoginModal = ({
  visible,
  onClose,
  onPressGetOtp,
  onPressFaceIssue,
  onPressBackDrop,
}: any) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <TouchableOpacity 
          style={styles.overlay} 
          activeOpacity={1} 
          onPress={onPressBackDrop}
        >
          <View style={styles.modalContainer}>
            <ImageBackground
              source={Imagepath.MODAL_BACKGROUND}
              style={[styles.backgroundImage]}
              resizeMode="contain"
            >
              {/* <View style={styles.blurOverlay}> */}
                <View style={styles.contentContainer}>
                  <View style={styles.headerSection}>
                    <Imagepath.PROFILE_ICON_SVG 
                      width={80} 
                      height={80} 
                      style={styles.profileIcon} 
                    />
                    <BaseTextBold style={styles.title}>Welcome Back!</BaseTextBold>
                    <BaseTextBold style={styles.subtitle}>
                      Unlock the door to seamless experience
                    </BaseTextBold>
                  </View>
                  
                  <View style={styles.inputSection}>
                    <TextInput
                      placeholder="Enter Email"
                      placeholderTextColor="#9CA3AF"
                      style={styles.input}
                      value={email}
                      onChangeText={text => {
                        setEmail(text);
                        if (!validateEmail(text)) {
                          setEmailError('Please enter a valid email');
                        } else setEmailError('');
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="done"
                      blurOnSubmit={true}
                    />
                    {emailError && email ? (
                      <Text style={styles.errorText}>
                        {emailError}
                      </Text>
                    ) : null}
                  </View>

                  <TouchableOpacity style={styles.otpButton} onPress={onPressOtp}>
                    <Text style={styles.otpText}>{'Get OTP'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={onPressFaceIssue} style={styles.helpButton}>
                    <BaseText style={styles.helpText}>Facing an issue?</BaseText>
                  </TouchableOpacity>
                </View>
              {/* </View> */}
            </ImageBackground>
          </View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default LoginModal;

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: RFValue(328 * 0.9),
    height: RFValue(449 * 0.9),
  },
  backgroundImage: {
    flex: 1,
    borderRadius: 18,
    // borderWidth: 1,
    padding: 10,
    overflow: 'hidden',
    // backgroundColor: 'rgba(69, 68, 68, 0.25)',
  },
  contentContainer: {
    flex: 1,
    borderRadius: 18,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  profileIcon: {
    marginBottom: 20,
  },
  title: {
    fontSize: RFValue(22),
    color: '#FFFFFF',
    marginBottom: 10,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(12),
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  inputSection: {
    width: '100%',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 45,
    fontSize: RFValue(12),
    fontWeight: 'bold',
    color: '#374151',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  otpButton: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  otpText: {
    color: '#3B82F6',
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  helpButton: {
    alignItems: 'center',
  },
  helpText: {
    fontSize: RFValue(14),
    fontWeight: '600',
    color: '#9CA3AF',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  errorText: {
    color: '#EF4444',
    fontSize: RFValue(10),
    marginTop: 8,
    alignSelf: 'flex-start',
    marginLeft: 16,
  },
});
