import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { useSelector } from 'react-redux';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import Imagepath from '../Utils/imagepath';

const OTPModal = ({ visible, onClose, onVerify ,onResendOtp}: any) => {
  const currentUser = useSelector((state: any) => state?.user);
  const [otpValue, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<TextInput[]>([]);
  const otp = `${currentUser?.userInfo?.customerData?.otp}`;

  const handleChange = (BaseText: string, index: number) => {
    const newOtp = [...otpValue];
    newOtp[index] = BaseText;
    setOtp(newOtp);
    if (BaseText && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  useEffect(() => {
    setOtpValue()
  }, [visible, currentUser]);

  const setOtpValue=()=>{
    if (visible) {
      const timer = setTimeout(() => {
        const autoFill = otp.split('');
        setOtp(autoFill);
        inputs.current[5]?.focus();
      }, 1000);

      return () => clearTimeout(timer);
    }
  }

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
          onPress={onClose}
        >
          <View style={styles.modalContainer}>
            <ImageBackground
              source={Imagepath.MODAL_BACKGROUND}
              style={[styles.backgroundImage]}
              resizeMode="contain"
            >
              <View style={styles.contentContainer}>
                <BaseTextBold style={styles.title}>Verify OTP</BaseTextBold>
                <BaseText style={styles.subtitle}>Enter the 6-digit verification code</BaseText>

                <View style={styles.otpContainer}>
                  {otpValue.map((digit, index) => (
                    <TextInput
                      key={index}
                      ref={(ref) => {
                        if (ref) inputs.current[index] = ref;
                      }}
                      style={styles.otpBox}
                      keyboardType="numeric"
                      maxLength={1}
                      value={digit}
                      onChangeText={(Text) => handleChange(Text, index)}
                    />
                  ))}
                </View>

                <View style={{flexDirection:'row'}}>
                  <BaseTextBold style={styles.resendBaseText}> Didn't get the code?</BaseTextBold>
                  <TouchableOpacity onPress={()=>{setOtp(['', '', '', '', '', '']);onResendOtp()}}>
                    <BaseTextBold style={styles.resendBaseText}> Resend</BaseTextBold>
                  </TouchableOpacity>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity style={styles.backBtn} onPress={onClose}>
                    <BaseTextBold style={styles.backBtnBaseText}>Back</BaseTextBold>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.verifyBtn} onPress={() => onVerify(otpValue.join(''))}>
                    <BaseTextBold style={styles.verifyBtnBaseText}>Verify OTP</BaseTextBold>
                  </TouchableOpacity>
                </View>
              </View>
            </ImageBackground>
          </View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default OTPModal;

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
    padding: 10,
    overflow: 'hidden',
  },
  contentContainer: {
    flex: 1,
    borderRadius: 18,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: RFValue(22),
    color: GlobalStyles.colors.White,
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(12),
    marginVertical: 12,
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
    width: '100%',
  },
  otpBox: {
    width: 40,
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    fontSize: RFValue(16),
    textAlign: 'center',
    marginHorizontal: 4,
    backgroundColor: '#FFFFFF',
    color: '#374151',
  },
  resendBaseText: {
    marginTop: 10,
    color: GlobalStyles.colors.White,
    fontSize: RFValue(11),
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 40,
    width: '100%',
    justifyContent: 'space-between',
  },
  backBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 30,
    marginRight: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  backBtnBaseText: {
    color: '#3B82F6',
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  verifyBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 30,
    marginLeft: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  verifyBtnBaseText: {
    color: '#3B82F6',
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
});

