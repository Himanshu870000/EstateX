import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import { useDispatch, useSelector } from 'react-redux';
import { addCase } from '../../redux/Slices/authSlice/thunk';
import { clearSupportCase } from '../../redux/Slices/authSlice/authSlice';
import { RootState, AppDispatch } from '../../redux/store';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import { RFValue } from "react-native-responsive-fontsize";

const ServiceRequest: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();
  const { supportCase, loading, supportData, supportLoading } = useSelector((state: RootState) => state.user);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [showSuccess, setShowSuccess] = React.useState(false);

  const formik = useFormik({
    initialValues: {
      supportCategory: '',
      supportSubject: '',
      supportDescription: '',
      userEmail: 'dhayalan2531@gmail.com',
    },
    validationSchema: Yup.object({
      supportCategory: Yup.string().required('Please select an issue.'),
      supportSubject: Yup.string().required('Please enter the subject.'),
      supportDescription: Yup.string().required('Please describe your issue.'),
    }),
    onSubmit: values => {
      dispatch(addCase(values));
    },
  });

  const caseCategories: string[] = supportData?.caseCategories || [];

  // Show modal only when supportCase changes from undefined to a value
  const prevSupportCase = React.useRef<import('../../redux/Slices/authSlice/thunk').AddCaseResponse | undefined>(undefined);
  React.useEffect(() => {
    if (!prevSupportCase.current && supportCase && supportCase.message) {
      setShowSuccess(true);
    }
    prevSupportCase.current = supportCase;
  }, [supportCase]);

  const handleClose = () => {
    setShowSuccess(false);
    dispatch(clearSupportCase());
  };

  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackButton onPress={() => navigation.goBack()} />

      <View style={styles.container}>
        <BaseTextBold style={styles.heading}>Raise a Service Request</BaseTextBold>
        <BaseText style={styles.subtitle}>
          Please select the type of issue that best matches your inquiry or request below.
        </BaseText>

        <BaseTextBold style={styles.label}>Select an Issue</BaseTextBold>
        <View style={styles.dropdownContainer}>
          <Picker
            selectedValue={formik.values.supportCategory}
            onValueChange={value => formik.setFieldValue('supportCategory', value)}
            onBlur={() => formik.setFieldTouched('supportCategory', true)}
            enabled={!supportLoading && caseCategories.length > 0}
            style={styles.dropdownPicker}
            dropdownIconColor="#aaa"
          >
            <Picker.Item label="Select an issue you have faced" value="" />
            {caseCategories.map((cat, idx) => (
              <Picker.Item key={cat + idx} label={cat} value={cat} />
            ))}
          </Picker>
          <View style={styles.dropdownIcon} pointerEvents="none">
            <Imagepath.DOWN_ARROW_GREY_SVG width={20} height={20} />
          </View>
        </View>
        {formik.touched.supportCategory && formik.errors.supportCategory && (
          <BaseText style={{ color: 'red', marginBottom: 4 }}>{formik.errors.supportCategory}</BaseText>
        )}

        {/* Others */}
        <BaseText style={styles.label}>Others</BaseText>
        <TextInput
          style={styles.input}
          placeholder="Write an issue"
          value={formik.values.supportSubject}
          onChangeText={formik.handleChange('supportSubject')}
          onBlur={formik.handleBlur('supportSubject')}
        />
        {formik.touched.supportSubject && formik.errors.supportSubject && (
          <BaseText style={{ color: 'red', marginBottom: 4 }}>{formik.errors.supportSubject}</BaseText>
        )}

        {/* Description */}
        <BaseText style={styles.label}>Description</BaseText>
        <TextInput
          style={[styles.input, styles.BaseTextArea]}
          placeholder="Describe your issue"
          multiline
          numberOfLines={5}
          value={formik.values.supportDescription}
          onChangeText={formik.handleChange('supportDescription')}
          onBlur={formik.handleBlur('supportDescription')}
        />
        {formik.touched.supportDescription && formik.errors.supportDescription && (
          <BaseText style={{ color: 'red', marginBottom: 4 }}>{formik.errors.supportDescription}</BaseText>
        )}
      </View>

      {/* Fixed Submit Button */}
      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={formik.handleSubmit as any}
          disabled={loading}
        >
          <BaseTextBold style={styles.buttonBaseText}>{loading ? 'Submitting...' : 'Submit'}</BaseTextBold>
        </TouchableOpacity>
      </View>

      {/* Glassmorphism Success Modal */}
      <GlassmorphismEffect showModal={showSuccess} modalHandler={handleClose} onPressBackDrop={handleClose}>
         <FastImage
          source={Imagepath.APPROVED_GIF}
          style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
        />
        <BaseTextBold style={styles.successBaseText}>
          {supportCase?.message || 'Your request has been raised successfully!'}
        </BaseTextBold>
        <BaseText style={styles.modalDescription}>
          We have received your service request and it is now being reviewed by our team.
          Thank you for contacting Ramky Estates.
        </BaseText>
        <TouchableOpacity
          onPress={handleClose}
          style={styles.continueButton}
        >
          <BaseTextBold style={styles.continueButtonBaseText}>Close</BaseTextBold>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </KeyboardAvoidingView>
  );
};

export default ServiceRequest;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  container: {
    padding: 16,
  },
  heading: {
    fontSize: RFValue(22),
    marginVertical: 20,
    marginTop: 60
  },
  label: {
    fontSize: RFValue(16),
    fontWeight: '600',
    marginBottom:10
  },
  input: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Silver_Gray,
    borderRadius: 10,
    padding: 14,
    fontSize: RFValue(16),
    backgroundColor: GlobalStyles.colors.Half_White,
    marginBottom:10
  },
  inputWithIcon: {
    position: 'relative',
    justifyContent: 'center',
  },
  inputWithPadding: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Silver_Gray,
    borderRadius: 10,
    padding: 14,
    fontSize: RFValue(16),
    backgroundColor: GlobalStyles.colors.Half_White,
    paddingRight: 40,
    marginBottom:20
  },
  iconRight: {
    position: 'absolute',
    right: 14,
  },
  BaseTextArea: {
    height: 150,
    textAlignVertical: 'top',
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  subtitle:{
    bottom:20,
  },
  button: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 8,
    borderRadius: 50,
    alignItems: 'center',
    elevation: 4,
  },
  buttonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(16),

  },
  successBaseText: {
    fontSize: RFValue(18),
    textAlign: 'center',
    marginBottom: 12,
    color: GlobalStyles.colors.White,
  },
  modalDescription: {
    fontSize: RFValue(13),
    color: '#f0f0f0',
    marginBottom: 20,
    textAlign:'justify'
  },
  continueButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 8,
    paddingHorizontal:90,
    borderRadius: 50,
    alignSelf: 'center',
  },
  continueButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(16)
  },
  dropdownContainer: {
    position: 'relative',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Silver_Gray,
    borderRadius: 10,
    backgroundColor: GlobalStyles.colors.Half_White,
    paddingLeft: 14,
    paddingRight: 40,
    justifyContent: 'center',
    height: 50,
    marginBottom: 8,
  },
  dropdownPicker: {
    width: '100%',
    color: '#333',
    backgroundColor: 'transparent',
    // Remove border/shadow from Picker itself if possible
  },
  // dropdownIcon: {
  //   position: 'absolute',
  //   right: 14,
  //   top: 0,
  //   bottom: 0,
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   height: '100%',
  //   pointerEvents: 'none',
  // },
  // dropdownContainer: {
  //   position: 'relative',
  //   borderWidth: 1,
  //   borderColor: GlobalStyles.colors.Silver_Gray,
  //   borderRadius: 10,
  //   backgroundColor: GlobalStyles.colors.Half_White,
  //   paddingLeft: 14,
  //   paddingRight: 40,
  //   justifyContent: 'center',
  //   height: 50,
  //   marginBottom: 8,
  // },
  // dropdownPicker: {
  //   width: '100%',
  //   color: '#333',
  //   backgroundColor: 'transparent',
  //   // Remove border/shadow from Picker itself if possible
  // },
  dropdownIcon: {
    position: 'absolute',
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    pointerEvents: 'none',
  },
});
