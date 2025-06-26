import React, { useState } from 'react';
import {
  View,
  Text,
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
        <Text style={styles.heading}>Raise a Service Request</Text>
        <Text>
          Please select the type of issue that best matches your inquiry or request below.
        </Text>

        {/* Select an Issue */}
        <Text style={styles.label}>Select an Issue</Text>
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
        <Text style={styles.label}>Others</Text>
        <TextInput
          style={styles.input}
          placeholder="Write an issue"
          editable={false}
        />

        {/* Description */}
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe your issue"
          multiline
          numberOfLines={5}
        />
      </View>

      {/* Fixed Submit Button */}
      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>
      </View>

      {/* Glassmorphism Success Modal */}
      <GlassmorphismEffect showModal={showSuccess} modalHandler={handleClose}>
         <FastImage
          source={Imagepath.APPROVED_GIF}
          style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
        />
        <Text style={styles.successText}>
          Your request has been raised successfully!
        </Text>
        <Text style={styles.modalDescription}>
          We have received your service request and it is now being reviewed by our team.
          Thank you for contacting Ramky Estates.
        </Text>
        <TouchableOpacity
          onPress={handleClose}
          style={styles.continueButton}
        >
          <Text style={styles.continueButtonText}>Close</Text>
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
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 20,
    marginTop: 50,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Silver_Gray,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: GlobalStyles.colors.Half_White,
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
    fontSize: 16,
    backgroundColor: GlobalStyles.colors.Half_White,
    paddingRight: 40,
  },
  iconRight: {
    position: 'absolute',
    right: 14,
  },
  textArea: {
    height: 150,
    textAlignVertical: 'top',
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  button: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 14,
    borderRadius: 50,
    alignItems: 'center',
    elevation: 4,
  },
  buttonText: {
    color: GlobalStyles.colors.White,
    fontSize: 16,
    fontWeight: 'bold',
  },
  successText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    color: GlobalStyles.colors.White,
  },
  modalDescription: {
    fontSize: 13,
    color: '#f0f0f0',
    marginBottom: 20,
    textAlign:'justify'
  },
  continueButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 10,
    paddingHorizontal:90,
    borderRadius: 50,
    alignSelf: 'center',
  },
  continueButtonText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
