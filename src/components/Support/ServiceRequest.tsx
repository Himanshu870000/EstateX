import React, { useState } from 'react';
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
import { RFValue } from "react-native-responsive-fontsize";



const ServiceRequest: React.FC = () => {
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = () => setShowSuccess(true);
  const handleClose = () => setShowSuccess(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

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

        <BaseText style={styles.label}>Select an Issue</BaseText>
        <View style={styles.inputWithIcon}>
          <TextInput
            style={styles.inputWithPadding}
            placeholder="Select an issue you have faced"
            editable={false}
          />
          <View style={styles.iconRight}>
            <Imagepath.DOWN_ARROW_GREY_SVG width={20} height={20} />
          </View>
        </View>

        {/* Others */}
        <BaseText style={styles.label}>Others</BaseText>
        <TextInput
          style={styles.input}
          placeholder="Write an issue"
          editable={false}
        />

        {/* Description */}
        <BaseText style={styles.label}>Description</BaseText>
        <TextInput
          style={[styles.input, styles.BaseTextArea]}
          placeholder="Describe your issue"
          multiline
          numberOfLines={5}
        />
      </View>

      {/* Fixed Submit Button */}
      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <BaseTextBold style={styles.buttonBaseText}>Submit</BaseTextBold>
        </TouchableOpacity>
      </View>

      {/* Glassmorphism Success Modal */}
      <GlassmorphismEffect showModal={showSuccess} modalHandler={handleClose}>
         <FastImage
          source={Imagepath.APPROVED_GIF}
          style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
        />
        <BaseTextBold style={styles.successBaseText}>
          Your request has been raised successfully!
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
});
