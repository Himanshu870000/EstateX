import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import Imagepath from '../Utils/imagepath';

const { width } = Dimensions.get('window');

const VerificationSuccessModal = ({ visible }: { visible: boolean }) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {}}
      statusBarTranslucent={true}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <TouchableOpacity 
          style={styles.overlay} 
          activeOpacity={1} 
          onPress={() => {}}
        >
          <View style={styles.modalContainer}>
            <ImageBackground
              source={Imagepath.SMALL_MODAL_BACKGROUND}
              style={styles.backgroundImage}
              resizeMode="cover"
            >
              <View style={styles.contentContainer}>
                <FastImage
                  source={require('../assets/verified_mail.gif')}
                  style={styles.icon}
                  resizeMode={FastImage.resizeMode.contain}
                />
                <BaseTextBold style={styles.title}>Verified Successfully.</BaseTextBold>
                <BaseTextBold style={styles.subtitle}>
                  Please wait we will log you{'\n'}in the system.
                </BaseTextBold>
              </View>
            </ImageBackground>
          </View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default VerificationSuccessModal;

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: wp('90%'), // 70% of screen width (smaller for success modal)
    height: hp('25%'), // 50% of screen height (smaller for success modal)
    maxWidth: 350, // Maximum width for larger screens
    maxHeight: 500, // Maximum height for larger screens
    minWidth: 250, // Minimum width for smaller screens
    minHeight: 300, // Minimum height for smaller screens
  },
  backgroundImage: {
    flex: 1,
    borderRadius: RFValue(18),
    overflow: 'hidden',
  },

  contentContainer: {
    flex: 1,
    borderRadius: RFValue(18),
    padding: RFValue(25),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: RFValue(25),
    overflow: 'hidden',
  },
  icon: {
    width: RFValue(100),
    height: RFValue(100),
    resizeMode: 'contain',
    alignSelf: 'center'
  },
  title: {
    fontSize: RFValue(15),
    color: GlobalStyles.colors.White,
    marginBottom: RFValue(6),
    textAlign: 'center',
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(11),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    lineHeight: RFValue(18),
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
