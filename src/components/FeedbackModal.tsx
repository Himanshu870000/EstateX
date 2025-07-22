import React, { useState } from 'react';
import { View,TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { useAppDispatch } from '../screens/SplashScreen';
import { postFaceIssue } from '../redux/Slices/authSlice/thunk';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const FeedbackModal = ({ isVisible, onClose }) => {
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [feedback, setFeedback] = useState('');
  const dispatch = useAppDispatch();

  const handleSubmit = () => {

    console.log({ email, mobile, feedback });
    const params = {
      "email": email,
      "phone": mobile,
      "description": feedback
    }

    dispatch(postFaceIssue(params))
      .unwrap()
      .then(response => {
        console.log('response---->', response);
        // if (response?.customerData?.customerValidate == "Customer Found") {
        //   setShowOTP(true);
        //   setShowLoginModal(false);
        // }
        // else {
        //   Alert.alert(response?.customerData?.customerValidate)
        // }
      })
      .catch(error => {
        console.error('Error fetching user info:', error);
      });
    onClose();
  };

  return (
    <GlassmorphismEffect showModal={isVisible} modalHandler={onClose}>
      <BaseTextBold style={styles.title}>Facing an issue?</BaseTextBold>
      <BaseTextBold style={styles.subtitle}>Tell us the issue you’re facing</BaseTextBold>

      <TextInput
        style={styles.input}
        placeholder="Enter Email"
        placeholderTextColor="#fff"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Enter mobile number"
        placeholderTextColor="#fff"
        value={mobile}
        onChangeText={setMobile}
        keyboardType="phone-pad"
      />

      <BaseTextBold style={styles.label}>Please let us know where we went wrong.</BaseTextBold>

      <TextInput
        style={[styles.input, styles.multilineInput]}
        placeholder="Write"
        placeholderTextColor="#fff"
        value={feedback}
        onChangeText={setFeedback}
        multiline
        numberOfLines={4}
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.backButton]}
          onPress={onClose}
        >
          <BaseTextBold style={styles.backBaseText}>Back</BaseTextBold>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.submitButton]}
          onPress={handleSubmit}
        >
          <BaseTextBold style={styles.submitBaseText}>Submit</BaseTextBold>
        </TouchableOpacity>
      </View>
    </GlassmorphismEffect>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: RFValue(22),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    color: GlobalStyles.colors.White,
    marginBottom: 15,
    width: '100%',
    fontWeight:'bold'
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
    borderRadius: 16,
  },
  label: {
    color: GlobalStyles.colors.White,
    marginBottom: 10,
    fontSize: RFValue(10),
    width: '100%',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    width: '100%',
  },
  button: {
    width: '48%',
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  backButton: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.White,
    backgroundColor: 'transparent',
  },
  submitButton: {
    backgroundColor: GlobalStyles.colors.White,
  },
  backBaseText: {
    color: GlobalStyles.colors.White,

  },
  submitBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
  },
});

export default FeedbackModal;
