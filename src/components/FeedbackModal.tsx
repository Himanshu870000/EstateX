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
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { useAppDispatch } from '../screens/SplashScreen';
import { postFaceIssue } from '../redux/Slices/authSlice/thunk';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP,widthPercentageToDP as wp } from "react-native-responsive-screen";
import Imagepath from '../Utils/imagepath';
const {width} = Dimensions.get('window')
const FeedbackModal = ({ 
  isVisible, 
  onClose, 
  onOpenLoginModal 
}: { 
  isVisible: boolean; 
  onClose: () => void;
  onOpenLoginModal?: () => void;
}) => {
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [feedback, setFeedback] = useState('');
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);


  const handleSubmit = () => {
  console.log({ email, mobile, feedback });
  const params = {
    email: email,
    phone: mobile,
    description: feedback,
  };

  setLoading(true); // start loader

  dispatch(postFaceIssue(params))
    .unwrap()
    .then(response => {
      console.log('response---->', response);

      setEmail("");
      setMobile("");
      setFeedback("");

      Alert.alert(
        "Submitted Successfully",
        "Please wait while our executive will connect with you"
      );
    })
    .catch(error => {
      console.error('Error posting user info:', error);
    })
    .finally(() => {
      setLoading(false); // stop loader
      onClose();
    });
};


  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        onClose(); // Close FeedbackModal
        // onOpenLoginModal?.(); // Open LoginModal if provided
      }}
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
            onPress={() => {
              onClose(); // Close FeedbackModal
              onOpenLoginModal?.(); // Open LoginModal if provided
            }} 
          />
          
          {/* Modal content */}
          <View style={styles.modalContainer}>
            <ImageBackground
              source={Imagepath.MODAL_BACKGROUND}
              style={styles.backgroundImage}
              resizeMode="cover"
            >
              <View style={styles.contentContainer}>
                <BaseTextBold style={styles.title}>Facing an issue?</BaseTextBold>
                <BaseTextBold style={styles.subtitle}>Tell us the issue you're facing</BaseTextBold>

                <TextInput
                  style={styles.input}
                  placeholder="Enter Email"
                  placeholderTextColor={GlobalStyles.colors.Cement_Gray}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter mobile number"
                  placeholderTextColor={GlobalStyles.colors.Cement_Gray}
                  value={mobile}
                  maxLength={10}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                />

                <BaseTextBold style={styles.label}>Please let us know where we went wrong.</BaseTextBold>

                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  placeholder="Write"
                  placeholderTextColor={GlobalStyles.colors.Cement_Gray}
                  value={feedback}
                  onChangeText={setFeedback}
                  multiline
                  numberOfLines={4}
                />

                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.button, styles.backButton]}
                    onPress={() => {
                      onClose(); // Close FeedbackModal
                      onOpenLoginModal?.(); // Open LoginModal if provided
                    }}
                  >
                    <BaseTextBold style={styles.backBaseText}>Back</BaseTextBold>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.button, styles.backButton]}
                    onPress={handleSubmit}
                    disabled={loading} // disable button while API is running
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#000" />
                    ) : (
                      <BaseTextBold style={styles.backBaseText}>Submit</BaseTextBold>
                    )}
                  </TouchableOpacity>

                </View>
              </View>
            </ImageBackground>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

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
    width: wp('88%'), // 85% of screen width
    height: hp('70%'), // 70% of screen height (larger for feedback form)
    maxWidth: 450, // Maximum width for larger screens
    maxHeight: 700, // Maximum height for larger screens
    minWidth: 300, // Minimum width for smaller screens
    minHeight: 500, // Minimum height for smaller screens,
    padding: 20
  },
  backgroundImage: {
    flex: 1,
    borderRadius: RFValue(18),
    overflow: 'hidden',
  },


  contentContainer: {
    flex: 0.9,
    borderRadius: RFValue(18),
    padding: RFValue(25),
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: RFValue(25),
    overflow: 'hidden',
  },
  title: {
    fontSize: RFValue(20),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: RFValue(4),
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(9),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: RFValue(15),
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  input: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: RFValue(25),
    paddingHorizontal: RFValue(18),
    paddingVertical: RFValue(12),
    color: GlobalStyles.colors.Black,
    marginBottom: RFValue(12),
    width: '100%',
    fontWeight: 'bold',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.BorderColor,
  },
  multilineInput: {
    height: RFValue(80),
    textAlignVertical: 'top',
    borderRadius: RFValue(16),
  },
  label: {
    color: GlobalStyles.colors.White,
    marginBottom: RFValue(8),
    fontSize: RFValue(9),
    width: '100%',
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: RFValue(12),
    width: '100%',
  },
  button: {
    width: '48%',
    paddingVertical: RFValue(12),
    borderRadius: RFValue(25),
    alignItems: 'center',
  },
  backButton: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.White,
    backgroundColor: GlobalStyles.colors.White,
  },
  backBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
});

export default FeedbackModal;
