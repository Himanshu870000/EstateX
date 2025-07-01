import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  AppState,
} from 'react-native';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { useSelector } from 'react-redux';

const OTPModal = ({ visible, onClose, onVerify ,onResendOtp}: any) => {
  const currentUser = useSelector((state: AppState) => state?.user);
  const [otpValue, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<TextInput[]>([]);
  const otp = `${currentUser?.userInfo?.customerData?.otp}`;

  

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otpValue];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) {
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
      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.subtitle}>Enter the 6-digit verification code</Text>

      <View style={styles.otpContainer}>
        {otpValue.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputs.current[index] = ref!)}
            style={styles.otpBox}
            keyboardType="numeric"
            maxLength={1}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
          />
        ))}
      </View>


      <View style={{flexDirection:'row'}}>
        <Text style={styles.resendText}> Didn’t get the code?</Text>
        <TouchableOpacity onPress={()=>{setOtp(['', '', '', '', '', '']);onResendOtp()}}>
          <Text style={[styles.resendText]}> Resend</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.backBtn} onPress={onClose}>
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.verifyBtn} onPress={() => onVerify(otpValue.join(''))}>
          <Text style={styles.verifyBtnText}>Verify OTP</Text>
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
  resendText: {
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
  backBtnText: {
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
  verifyBtnText: {
    color: GlobalStyles.colors.White,
    fontWeight: 'bold',
  },
});

