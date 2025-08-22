import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSelector } from 'react-redux';
import BaseTextBold from './Common/BaseTextBold';
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import Imagepath from '../Utils/imagepath';
import OTPInputView from '@twotalltotems/react-native-otp-input';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { widthPercentageToDP as wp } from "react-native-responsive-screen";
import { RFValue } from 'react-native-responsive-fontsize';


const OTPModal = ({ visible, onClose, onVerify, onResendOtp }: any) => {
  const currentUser = useSelector((state: any) => state?.user);
  const [otpValue, setOtp] = useState('');
  const otp = `${currentUser?.userInfo?.customerData?.otp}`;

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
              >
                <View style={styles.contentContainer}>
                  <BaseTextBold style={styles.title}>Verify OTP</BaseTextBold>
                  <BaseTextBold style={styles.subtitle}>
                    Enter the 6-digit verification code
                  </BaseTextBold>

                  <OTPInputView
                    style={{ width: '110%', height: hp(8) }}
                    pinCount={6}
                    code={otpValue}
                    onCodeChanged={setOtp}
                    autoFocusOnLoad={false}
                    codeInputFieldStyle={styles.otpBox}
                    codeInputHighlightStyle={styles.otpBoxActive}
                    onCodeFilled={(code) => {
                      setOtp(code);
                      console.log('Code filled:', code);
                    }}
                  />

                  <View style={{ flexDirection: 'row', marginTop: hp(2) }}>
                    <BaseTextBold style={styles.resendBaseText}>
                      Didn't get the code?
                    </BaseTextBold>
                    <TouchableOpacity
                      onPress={() => {
                        setOtp('');
                        onResendOtp();
                      }}
                    >
                      <BaseTextBold style={styles.resendBaseText}>
                        {' '}Resend
                      </BaseTextBold>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={onClose}>
                      <BaseTextBold style={styles.backBtnBaseText}>Back</BaseTextBold>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.verifyBtn}
                      onPress={() => onVerify(otpValue)}
                    >
                      <BaseTextBold style={styles.verifyBtnBaseText}>
                        Verify OTP
                      </BaseTextBold>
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

