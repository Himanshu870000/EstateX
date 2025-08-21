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
  ActivityIndicator,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BaseTextBold from './Common/BaseTextBold';
import BaseText from './Common/BaseText';
import { RFValue } from "react-native-responsive-fontsize";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const {height, width} = Dimensions.get('window');

const LoginModal = ({
  visible,
  onClose,
  onPressGetOtp,
  onPressFaceIssue,
  onPressBackDrop,
  loading,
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
      onRequestClose={onPressBackDrop}
      statusBarTranslucent={true}
      presentationStyle="overFullScreen"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={styles.overlay}>
          {/* Invisible backdrop that covers the entire screen */}
          <TouchableOpacity 
            style={styles.backdrop} 
            activeOpacity={1}
            onPress={onPressBackDrop} 
          />
          
          {/* Modal content */}
          <View style={styles.modalContainer}>
            <ImageBackground
              source={Imagepath.MODAL_BACKGROUND}
              style={styles.backgroundImage}
              resizeMode="cover"
            >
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
                {loading ? (
              <ActivityIndicator size="small" color="#000" />
            ) : (
              <Text style={styles.otpText}>{'Get OTP'}</Text>
            )}                  
            </TouchableOpacity>

                <TouchableOpacity onPress={onPressFaceIssue} style={styles.helpButton}>
                  <BaseText style={styles.helpText}>Facing an issue?</BaseText>
                </TouchableOpacity>
              </View>
            </ImageBackground>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default LoginModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black4,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  modalContainer: {
    width: wp('85%'), // 85% of screen width
    height: hp('57%'), // 60% of screen height
    maxWidth: 400, // Maximum width for larger screens
    maxHeight: 600, // Maximum height for larger screens
    minWidth: 280, // Minimum width for smaller screens
    minHeight: 400, // Minimum height for smaller screens
  },
  backgroundImage: {
    flex: 1,
    borderRadius: RFValue(18),
    overflow: 'hidden',
  },


  contentContainer: {
    flex: 1,
    borderRadius: RFValue(18),
    padding: RFValue(25),
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: RFValue(25),
    overflow: 'hidden',
  },
  headerSection: {
    alignItems: 'center',
    flex: 0.7,
    justifyContent: 'center',
    marginBottom: RFValue(15),
  },
  profileIcon: {
    marginBottom: RFValue(15),
  },
  title: {
    fontSize: RFValue(20),
    color: GlobalStyles.colors.White,
    // marginBottom: RFValue(8),
    fontWeight: 'bold',
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: RFValue(11),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  inputSection: {
    width: '100%',
    // marginBottom: RFValue(15),
    flex: 0.4,
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: RFValue(25),
    paddingHorizontal: RFValue(18),
    height: RFValue(42),
    fontSize: RFValue(12),
    fontWeight: 'bold',
    color: GlobalStyles.colors.Black,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
  },
  otpButton: {
    width: '100%',
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: RFValue(25),
    height: RFValue(42),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: RFValue(15),
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
  },
  otpText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  helpButton: {
    alignItems: 'center',
    marginTop: RFValue(8),
    flex: 0.2,
    justifyContent: 'center',
  },
  helpText: {
    fontSize: RFValue(13),
    fontWeight: '600',
    color: '#fff',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  errorText: {
    color: GlobalStyles.colors.Primary_Red,
    fontSize: RFValue(9),
    marginTop: RFValue(5),
    alignSelf: 'flex-start',
    marginLeft: RFValue(16),
  },
  keyboardAvoidingView: {
    flex: 1,
  },
});
