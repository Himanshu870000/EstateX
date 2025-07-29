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
              style={[styles.backgroundImage]}
              resizeMode="contain"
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
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: RFValue(285),
    height: RFValue(300),
  },
  backgroundImage: {
    flex: 1,
    // width: RFValue(285),
    // height: RFValue(300),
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
  icon: {
    width: 120,
    height: 120,
    marginBottom: 20,
    resizeMode: 'contain',
    alignSelf: 'center'
  },
  title: {
    fontSize: RFValue(16),
    color: GlobalStyles.colors.White,
    marginBottom: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
