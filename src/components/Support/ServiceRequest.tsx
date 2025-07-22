import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
  Pressable,
  ActivityIndicator,
  Dimensions,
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
  const [dropdownVisible, setDropdownVisible] = React.useState(false);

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
    navigation.goBack();
    dispatch(clearSupportCase());
  };

  const screenWidth = Dimensions.get('window').width;
  const modalWidth = screenWidth * 0.9;

  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {loading && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.2)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100,
        }}>
          <ActivityIndicator size="large" color={GlobalStyles.colors.Dark_Blue} />
        </View>
      )}
      <BackButton onPress={() => navigation.goBack()} />

      <View style={styles.container}>
        <BaseTextBold style={styles.heading}>Raise a Service Request</BaseTextBold>
        <BaseText style={styles.subtitle}>
          Please select the type of issue that best matches your inquiry or request below.
        </BaseText>

        <BaseTextBold style={styles.label}>Select an Issue</BaseTextBold>
        <TouchableOpacity
          style={[
            styles.dropdown,
            formik.errors.supportCategory && formik.touched.supportCategory && styles.errorInput,
          ]}
          onPress={() => setDropdownVisible(true)}
          disabled={supportLoading || caseCategories.length === 0}
        >
          {formik.values.supportCategory ? (
            <BaseText style={styles.dropdownBoldBaseText}>
              {formik.values.supportCategory}
            </BaseText>
          ) : (
            <BaseText style={styles.dropdownBaseText}>
              Select an issue you have faced
            </BaseText>
          )}
          <Imagepath.DOWN_ARROW_GREY_SVG width={20} height={20} />
        </TouchableOpacity>
        <Modal
          visible={dropdownVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setDropdownVisible(false)}
        >
          <Pressable
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', justifyContent: 'center', alignItems: 'center', paddingVertical: 175 }}
            onPress={() => setDropdownVisible(false)}
          >
            <View
              style={{
                backgroundColor: '#fff',
                borderRadius: 10,
                padding: 10,
                maxHeight: 350,
                alignSelf: 'center',
                width: '80%',
                justifyContent: 'flex-end',
              }}
            >
              <FlatList
                data={caseCategories}
                keyExtractor={(item, idx) => item + idx}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={{
                      padding: 14,
                      borderBottomWidth: 1,
                      borderBottomColor: '#eee',
                    }}
                    onPress={() => {
                      formik.setFieldValue('supportCategory', item);
                      setDropdownVisible(false);
                    }}
                  >
                    <BaseText style={{ fontSize: RFValue(16), color: '#222' }}>{item}</BaseText>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <BaseText style={{ textAlign: 'center', padding: 20 }}>No issues available</BaseText>
                }
              />
            </View>
          </Pressable>
        </Modal>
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
  dropdown: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Grey,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dropdownBaseText: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Grey,
  },
  dropdownBoldBaseText: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Black,
    fontFamily: 'SF-Pro-Display-Medium',
  },
  errorInput: {
    borderColor: GlobalStyles.colors.Primary_Red,
  },
});
