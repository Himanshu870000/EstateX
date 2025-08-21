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

  // useEffect(() => {
  //   setOtpValue()
  // }, [visible, currentUser]);

  // const setOtpValue=()=>{
  //   if (visible) {
  //     const timer = setTimeout(() => {
  //       const autoFill = otp.split('');
  //       setOtp(autoFill);
  //       inputs.current[5]?.focus();
  //     }, 1000);

  //     return () => clearTimeout(timer);
  //   }
  // }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
      presentationStyle="overFullScreen"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <ImageBackground
              source={Imagepath.MODAL_BACKGROUND}
              style={styles.backgroundImage}
              resizeMode="cover"
            >
              <TouchableOpacity 
                style={styles.contentTouchable}
                activeOpacity={1} 
                onPress={() => {}} // Prevent touch event from bubbling up
              >
                <View style={styles.contentContainer}>
                  <BaseTextBold style={styles.title}>Verify OTP</BaseTextBold>
                  <BaseTextBold style={styles.subtitle}>Enter the 6-digit verification code</BaseTextBold>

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
              </TouchableOpacity>
            </ImageBackground>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default OTPModal;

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
  modalContainer: {
    width: wp('85%'), // 85% of screen width
    height: hp('58%'), // 60% of screen height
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

  contentTouchable: {
    flex: 1,
  },
  contentContainer: {
    flex: 0.85,
    borderRadius: RFValue(18),
    padding: RFValue(25),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: RFValue(25),
    overflow: 'hidden',
  },
  title: {
    fontSize: RFValue(20),
    color: GlobalStyles.colors.White,
    marginBottom: RFValue(8),
    textShadowColor: GlobalStyles.colors.Black4,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: RFValue(11),
    marginVertical: RFValue(8),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    textShadowColor: GlobalStyles.colors.Black4,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: RFValue(15),
    alignSelf: 'center',
    width: '110%',
    // flex: 1,
    alignItems: 'center',
  },
  otpBox: {
    width: RFValue(35),
    height: RFValue(42),
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
    borderRadius: RFValue(8),
    fontSize: RFValue(14),
    textAlign: 'center',
    marginHorizontal: RFValue(2),
    backgroundColor: GlobalStyles.colors.White,
    color: GlobalStyles.colors.Black,
  },
  resendBaseText: {
    marginTop: RFValue(8),
    color: GlobalStyles.colors.White,
    fontSize: RFValue(10),
    textShadowColor:GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: RFValue(15),
    width: '100%',
    justifyContent: 'space-between',
  },
  backBtn: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.White,
    padding: RFValue(12),
    borderRadius: RFValue(30),
    marginRight: RFValue(10),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
  },
  backBtnBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  verifyBtn: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.White,
    padding: RFValue(12),
    borderRadius: RFValue(30),
    marginLeft: RFValue(10),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
  },
  verifyBtnBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
});

