import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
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
  const [timer, setTimer] = useState(0);
  const [canResend, setCanResend] = useState(true);
  const [otpKey, setOtpKey] = useState(0); // Key to force re-rendering
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']); // Manual OTP handling
  const otpInputRef = useRef<any>(null);
  const otp = `${currentUser?.userInfo?.customerData?.otp}`;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer) => {
          if (prevTimer <= 1) {
            setCanResend(true);
            return 0;
          }
          return prevTimer - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer]);

  useEffect(() => {
    if (visible) {
      setTimer(120); 
      setCanResend(false); 
      setOtp('');
      setOtpDigits(['', '', '', '', '', '']); // Clear manual digits
      // Force refresh the OTP input component
      setOtpKey(prev => prev + 1);
      // Focus the OTP input after a short delay to ensure modal is fully rendered
      setTimeout(() => {
        if (otpInputRef.current) {
          if (Platform.OS === 'ios') {
            // For iOS, focus the hidden TextInput multiple times to ensure it works
            otpInputRef.current.focus();
            setTimeout(() => {
              if (otpInputRef.current) {
                otpInputRef.current.focus();
              }
            }, 200);
          } else {
            otpInputRef.current.focusField(0);
          }
        }
      }, Platform.OS === 'ios' ? 300 : 100);
    }
  }, [visible]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleResendOtp = useCallback(() => {
    if (canResend) {
      // Clear OTP input completely
      setOtp('');
      setOtpDigits(['', '', '', '', '', '']); // Clear manual digits
      setTimer(120);
      setCanResend(false);
      
      // Force refresh the OTP input component
      setOtpKey(prev => prev + 1);
      
      // Focus the first input field after clearing
      setTimeout(() => {
        if (otpInputRef.current) {
          if (Platform.OS === 'ios') {
            otpInputRef.current.focus();
          } else {
            otpInputRef.current.focusField(0);
          }
        }
      }, 100);
      
      onResendOtp();
    }
  }, [canResend, onResendOtp]);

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

                  {/* Custom OTP Input for iOS */}
                  {Platform.OS === 'ios' ? (
                    <View style={styles.iosOtpContainer}>
                      {/* Hidden TextInput for iOS */}
                      <TextInput
                        ref={otpInputRef}
                        style={{ opacity: 0, position: 'absolute', height: 1, width: 1 }}
                        value={otpValue}
                        maxLength={6}
                        keyboardType="number-pad"
                        placeholder=""
                        onChangeText={(text) => {
                          // Only allow numeric input
                          const numericText = text.replace(/[^0-9]/g, '');
                          const digits = numericText.split('');
                          const newDigits = ['', '', '', '', '', ''];
                          
                          // Fill array with entered digits
                          digits.forEach((digit, index) => {
                            if (index < 6) {
                              newDigits[index] = digit;
                            }
                          });
                          
                          console.log('iOS input changed:', numericText, 'Digits:', newDigits);
                          setOtpDigits(newDigits);
                          setOtp(numericText);
                          
                          // Check if all digits are filled
                          if (numericText.length === 6) {
                            console.log('All 6 digits entered:', numericText);
                          }
                        }}
                        onKeyPress={({ nativeEvent }) => {
                          if (nativeEvent.key === 'Backspace') {
                            console.log('Backspace pressed');
                          }
                        }}
                        autoFocus={false}
                      />
                      
                      {/* Visual OTP Boxes */}
                      {otpDigits.map((digit, index) => (
                        <TouchableOpacity
                          key={index}
                          style={[
                            styles.iosOtpBox,
                            digit ? styles.otpBoxActive : {}
                          ]}
                          onPress={() => {
                            // Focus the hidden input when any box is tapped
                            if (otpInputRef.current) {
                              otpInputRef.current.focus();
                            }
                          }}
                        >
                          <BaseTextBold style={styles.iosOtpDigitText}>
                            {digit || ''}
                          </BaseTextBold>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : (
                    <OTPInputView
                      ref={otpInputRef}
                      style={{ width: '120%', height: hp(8),
                      paddingHorizontal: 15,
                       }}
                      pinCount={6}
                      code={otpValue}
                      onCodeChanged={(code) => {
                        // Filter out non-numeric characters
                        const numericCode = code.replace(/[^0-9]/g, '');
                        setOtp(numericCode);
                        console.log('Code changed:', numericCode);
                      }}
                      autoFocusOnLoad={true}
                      editable={true}
                      keyboardType="number-pad"
                      codeInputFieldStyle={styles.otpBox}
                      codeInputHighlightStyle={styles.otpBoxActive}
                      onCodeFilled={(code) => {
                        const numericCode = code.replace(/[^0-9]/g, '');
                        setOtp(numericCode);
                        console.log('Code filled:', numericCode, 'Length:', numericCode.length);
                      }}
                      secureTextEntry={false}
                      clearInputs={false}
                      selectionColor={GlobalStyles.colors.Dark_Blue}
                      placeholderCharacter=""
                      placeholderTextColor={GlobalStyles.colors.BorderColor}
                      // Force re-render when OTP is cleared
                      key={otpKey}
                    />
                  )}

                <View style={styles.resendCard}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <BaseTextBold style={styles.resendBaseText}>
                      Didn't get the code?
                      {timer > 0 ? ` ${formatTime(timer)}` : ""}
                    </BaseTextBold>

                    {/* Show Resend only when timer is 0 */}
                    {timer === 0 && (
                      <TouchableOpacity
                        onPress={handleResendOtp}
                        style={{ marginLeft: 5 }}
                      >
                        <BaseTextBold style={styles.resendLinkText}>
                          Resend
                        </BaseTextBold>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                  <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => {
                      // Clear everything when closing
                      setTimer(0);
                      setCanResend(true);
                      setOtp('');
                      setOtpDigits(['', '', '', '', '', '']); // Clear manual digits
                      
                      // Clear OTP input ref if possible
                      if (otpInputRef.current && otpInputRef.current.clear) {
                        otpInputRef.current.clear();
                      }
                      
                      onClose();
                    }}>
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
    width: wp('85%'), 
    height: hp('58%'),
    maxWidth: 400, 
    maxHeight: 600,
    minWidth: 280, 
    minHeight: 400,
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
  // iOS-specific OTP container - matches Android width and padding
  iosOtpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: RFValue(15),
    alignSelf: 'center',
    width: '120%', // Match Android width
    paddingHorizontal: 15, // Match Android padding (no RFValue)
    alignItems: 'center',
    height: hp(8), // Match Android height
  },
  // iOS-specific OTP box - matches Android otpBox styling exactly
  iosOtpBox: {
    width: RFValue(35),
    height: RFValue(42),
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
    borderRadius: RFValue(8),
    marginHorizontal: RFValue(2),
    backgroundColor: GlobalStyles.colors.White,
    alignItems: 'center',
    justifyContent: 'center',
    // Add padding to match Android TextInput behavior
    paddingVertical: RFValue(8),
    paddingHorizontal: RFValue(4),
  },
  // iOS-specific digit text - matches Android text rendering exactly
  iosOtpDigitText: {
    fontSize: RFValue(18),
    fontWeight: 'bold',
    color: GlobalStyles.colors.Black,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
    // Match Android line height
    lineHeight: RFValue(22),
  },
  // Android OTP box styling (used by OTPInputView)
  otpBox: {
    width: RFValue(35),
    height: RFValue(42),
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
    borderRadius: RFValue(8),
    fontSize: RFValue(18),
    textAlign: 'center',
    marginHorizontal: RFValue(2),
    backgroundColor: GlobalStyles.colors.White,
    color: GlobalStyles.colors.Black,
    paddingVertical: RFValue(8),
    paddingHorizontal: RFValue(4),
    fontWeight: 'bold',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  otpBoxActive: {
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 2,
  },
  resendBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(12),
    fontWeight: '600',
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  resendCard: {
    borderRadius: RFValue(12),
    padding: RFValue(4),
    marginTop: hp(2),
    marginHorizontal: RFValue(10),
  },
  resendContent: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resendLink: {
    color: GlobalStyles.colors.White,
    textDecorationLine: 'underline',
  },
  resendButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: RFValue(12),
    paddingVertical: RFValue(6),
    borderRadius: RFValue(18),
    minWidth: RFValue(70),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: RFValue(10),
  },

  resendLinkText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(11),
    fontWeight: 'bold',
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  timerContainer: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: RFValue(10),
    paddingVertical: RFValue(5),
    borderRadius: RFValue(14),
    minWidth: RFValue(55),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: RFValue(10),
  },
  timerText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(11),
    fontWeight: 'bold',
    textAlign: 'center',
    textAlignVertical: 'center',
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
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    padding: RFValue(12),
    borderRadius: RFValue(30),
    marginLeft: RFValue(10),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Blue,
  },
  verifyBtnBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
});
