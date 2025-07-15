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
import BaseTextBold from './Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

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
      <BaseTextBold style={styles.title}>Verify OTP</BaseTextBold>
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
        <BaseTextBold style={styles.resendBaseText}> Didn’t get the code?</BaseTextBold>
        <TouchableOpacity onPress={()=>{setOtp(['', '', '', '', '', '']);onResendOtp()}}>
          <BaseTextBold style={[styles.resendBaseText]}> Resend</BaseTextBold>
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
    </GlassmorphismEffect>
  );
};

export default OTPModal;

const styles = StyleSheet.create({
  title: {
    fontSize: RFValue(24),
    color: GlobalStyles.colors.White,
  },
  subtitle: {
    fontSize: RFValue(14),
    marginVertical: 12,
    color: GlobalStyles.colors.White,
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
    fontSize: RFValue(18),
    textAlign: 'center',
    marginHorizontal: 4,
    backgroundColor: GlobalStyles.colors.Translucent_white, 
    color: GlobalStyles.colors.Black,
  },
  resendBaseText: {
    marginTop: 10,
    color: GlobalStyles.colors.White,
    fontSize: RFValue(13),
  
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 80,
    width: '100%',
    justifyContent: 'space-between',
  },
  backBtn: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Semi_transparent,
    padding: 12,
    borderRadius: 30,
    marginRight: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Grey,
  },
  backBtnBaseText: {
    color: GlobalStyles.colors.Dark_Blue ,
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
  },
});

