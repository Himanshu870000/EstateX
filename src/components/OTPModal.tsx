import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  AppState,
} from 'react-native';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { useSelector } from 'react-redux';
import BaseText from './Common/BaseText';

const OTPModal = ({ visible, onClose, onVerify ,onResendOtp}: any) => {
  const currentUser = useSelector((state: AppState) => state?.user);
  const [otpValue, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<BaseTextInput[]>([]);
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
    <GlassmorphismEffect onPressBackDrop={()=>{console.log('')}} 
       showModal={visible} modalHandler={onClose}>
      <BaseText style={styles.title}>Verify OTP</BaseText>
      <BaseText style={styles.subtitle}>Enter the 6-digit verification code</BaseText>

      <View style={styles.otpContainer}>
        {otpValue.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputs.current[index] = ref!)}
            style={styles.otpBox}
            keyboardType="numeric"
            maxLength={1}
            value={digit}
            onChangeBaseText={(Text) => handleChange(Text, index)}
          />
        ))}
      </View>


      <View style={{flexDirection:'row'}}>
        <BaseText style={styles.resendBaseText}> Didn’t get the code?</BaseText>
        <TouchableOpacity onPress={()=>{setOtp(['', '', '', '', '', '']);onResendOtp()}}>
          <BaseText style={[styles.resendBaseText]}> Resend</BaseText>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.backBtn} onPress={onClose}>
          <BaseText style={styles.backBtnBaseText}>Back</BaseText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.verifyBtn} onPress={() => onVerify(otpValue.join(''))}>
          <BaseText style={styles.verifyBtnBaseText}>Verify OTP</BaseText>
        </TouchableOpacity>
      </View>
    </GlassmorphismEffect>
  );
};

export default OTPModal;

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    marginVertical: 12,
    color: '#eee',
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  otpBox: {
    width: 40,
    height: 48,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    fontSize: 18,
    textAlign: 'center',
    marginHorizontal: 4,
    backgroundColor: '#ffffffaa', // translucent white for better contrast
    color: '#000',
  },
  resendBaseText: {
    marginTop: 10,
    color: '#fff',
    fontSize: 13,
    fontWeight: '700'
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 80,
    width: '100%',
    justifyContent: 'space-between',
  },
  backBtn: {
    flex: 1,
    backgroundColor: '#ffffffcc',
    padding: 12,
    borderRadius: 30,
    marginRight: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  backBtnBaseText: {
    color: GlobalStyles.colors.Dark_Blue ,
    fontWeight: 'bold',
  },
  verifyBtn: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    padding: 12,
    borderRadius: 30,
    marginLeft: 10,
    alignItems: 'center',
  },
  verifyBtnBaseText: {
    color: GlobalStyles.colors.White,
    fontWeight: 'bold',
  },
});

