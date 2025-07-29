import React, { useState } from 'react';
import { 
  View,
  TextInput, 
  TouchableOpacity, 
  StyleSheet,
  Modal,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { useAppDispatch } from '../screens/SplashScreen';
import { postFaceIssue } from '../redux/Slices/authSlice/thunk';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import Imagepath from '../Utils/imagepath';

const FeedbackModal = ({ isVisible, onClose }: { isVisible: boolean; onClose: () => void }) => {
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

    dispatch(postFaceIssue(params) as any)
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
    <Modal
      visible={isVisible}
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
                <BaseTextBold style={styles.title}>Facing an issue?</BaseTextBold>
                <BaseTextBold style={styles.subtitle}>Tell us the issue you're facing</BaseTextBold>

                <TextInput
                  style={styles.input}
                  placeholder="Enter Email"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter mobile number"
                  placeholderTextColor="#9CA3AF"
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                />

                <BaseTextBold style={styles.label}>Please let us know where we went wrong.</BaseTextBold>

                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  placeholder="Write"
                  placeholderTextColor="#9CA3AF"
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
              </View>
            </ImageBackground>
          </View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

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
    textAlign: 'center',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    color: '#374151',
    marginBottom: 15,
    width: '100%',
    fontWeight: 'bold',
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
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
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  backBaseText: {
    color: '#3B82F6',
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  submitBaseText: {
    color: '#3B82F6',
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
});

export default FeedbackModal;
