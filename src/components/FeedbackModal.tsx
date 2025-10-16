import React, {useState} from 'react';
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
import {Formik} from 'formik';
import * as Yup from 'yup';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {useAppDispatch} from '../screens/SplashScreen';
import {postFaceIssue} from '../redux/Slices/authSlice/thunk';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import Imagepath from '../Utils/imagepath';
const {width} = Dimensions.get('window');

// Validation schema
const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Please enter a valid email')
    .required('Email is required'),
  mobile: Yup.string()
    .matches(/^[0-9]{10}$/, 'Mobile number must be 10 digits')
    .required('Mobile number is required'),
  feedback: Yup.string()
    .min(10, 'Feedback must be at least 10 characters')
    .required('Feedback is required'),
});

const FeedbackModal = ({
  isVisible,
  onClose,
  onOpenLoginModal,
}: {
  isVisible: boolean;
  onClose: () => void;
  onOpenLoginModal?: () => void;
}) => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (values: any) => {
    // console.log('Form values:', values);
    const params = {
      email: values.email,
      phone: values.mobile,
      description: values.feedback,
    };

    setLoading(true); // start loader

    dispatch(postFaceIssue(params))
      .unwrap()
      .then(response => {
        // console.log('response---->', response);

        Alert.alert(
          'Submitted Successfully',
          'Please wait while our executive will connect with you',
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
      presentationStyle="overFullScreen">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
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
              resizeMode="cover">
              <Formik
                initialValues={{
                  email: '',
                  mobile: '',
                  feedback: '',
                }}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}>
                {({
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  values,
                  errors,
                  touched,
                  isValid,
                }) => (
                  <View style={styles.contentContainer}>
                    <BaseTextBold style={styles.title}>
                      Facing an issue?
                    </BaseTextBold>
                    <BaseTextBold style={styles.subtitle}>
                      Tell us the issue you're facing
                    </BaseTextBold>

                    <TextInput
                      style={[
                        styles.input,
                        errors.email && touched.email && styles.errorInput,
                      ]}
                      placeholder="Enter Email"
                      placeholderTextColor={GlobalStyles.colors.Cement_Gray}
                      value={values.email}
                      onChangeText={handleChange('email')}
                      onBlur={handleBlur('email')}
                      keyboardType="email-address"
                    />
                    {errors.email && touched.email && (
                      <BaseText style={styles.errorText}>
                        {errors.email}
                      </BaseText>
                    )}

                    <TextInput
                      style={[
                        styles.input,
                        errors.mobile && touched.mobile && styles.errorInput,
                      ]}
                      placeholder="Enter mobile number"
                      placeholderTextColor={GlobalStyles.colors.Cement_Gray}
                      value={values.mobile}
                      maxLength={10}
                      onChangeText={handleChange('mobile')}
                      onBlur={handleBlur('mobile')}
                      keyboardType="phone-pad"
                    />
                    {errors.mobile && touched.mobile && (
                      <BaseText style={styles.errorText}>
                        {errors.mobile}
                      </BaseText>
                    )}

                    <BaseTextBold style={styles.label}>
                      Please let us know where we went wrong.
                    </BaseTextBold>

                    <TextInput
                      style={[
                        styles.input,
                        styles.multilineInput,
                        errors.feedback &&
                          touched.feedback &&
                          styles.errorInput,
                      ]}
                      placeholder="Write"
                      placeholderTextColor={GlobalStyles.colors.Cement_Gray}
                      value={values.feedback}
                      onChangeText={handleChange('feedback')}
                      onBlur={handleBlur('feedback')}
                      multiline
                      numberOfLines={4}
                    />
                    {errors.feedback && touched.feedback && (
                      <BaseText style={styles.errorText}>
                        {errors.feedback}
                      </BaseText>
                    )}

                    <View style={styles.buttonContainer}>
                      {/* Back Button */}
                      <TouchableOpacity
                        style={[styles.button, styles.backButton]}
                        onPress={() => {
                          onClose();
                          onOpenLoginModal?.();
                        }}>
                        <BaseTextBold
                          style={{
                            color: GlobalStyles.colors.White,
                            fontSize: RFValue(14),
                          }}>
                          Back
                        </BaseTextBold>
                      </TouchableOpacity>

                      {/* Submit Button */}
                      <TouchableOpacity
                        style={[
                          styles.button,
                          styles.submitButton,
                          !isValid && styles.disabledButton,
                        ]}
                        onPress={() => handleSubmit()}
                        disabled={loading || !isValid}>
                        {loading ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <BaseTextBold
                            style={{
                              color: GlobalStyles.colors.Dark_Blue,
                              fontSize: RFValue(14),
                            }}>
                            Submit
                          </BaseTextBold>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </Formik>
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
    padding: 20,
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
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: RFValue(15),
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: {width: 0, height: 1},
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
    fontSize: RFValue(10),
    width: '100%',
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: RFValue(12),
    width: '120%',
  },
  button: {
    width: '48%',
    paddingVertical: RFValue(6),
    paddingHorizontal: RFValue(20),
    borderRadius: RFValue(25),
    alignItems: 'center',
  },
  backButton: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.White,
    backgroundColor: GlobalStyles.colors.Transparent,
  },
  backBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  errorInput: {
    borderColor: '#ff6b6b',
    borderWidth: 2,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: RFValue(10),
    marginTop: -8,
    marginBottom: 8,
    marginLeft: 8,
    alignSelf: 'flex-start',
  },
  disabledButton: {
    opacity: 0.6,
  },

  submitButton: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.White,
    backgroundColor: GlobalStyles.colors.White,
  },
});

export default FeedbackModal;
