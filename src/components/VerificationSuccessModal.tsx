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
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import Imagepath from '../Utils/imagepath';

const {width} = Dimensions.get('window');

interface ModalProps {
  visible: boolean;
  titleText: string;
  subtitleText: string;
  isSuccess: boolean;
  onClose?: () => void;
}

const VerificationSuccessModal = ({
  visible,
  titleText,
  subtitleText,
  isSuccess,
  onClose,
}: ModalProps) => {
  const iconSource = isSuccess
    ? require('../assets/verified_mail.gif')
    : require('../assets/verified_mail.gif');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose || (() => {})}
      statusBarTranslucent={true}
      presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <ImageBackground
            source={Imagepath.SMALL_MODAL_BACKGROUND}
            style={styles.backgroundImage}
            resizeMode="cover">
            <View style={styles.contentContainer}>
              <FastImage
                source={iconSource}
                style={styles.icon}
                resizeMode={FastImage.resizeMode.contain}
              />
              <BaseTextBold style={styles.title}>{titleText}</BaseTextBold>
              <BaseTextBold style={styles.subtitle}>
                {subtitleText}
              </BaseTextBold>
              {onClose && (
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                  activeOpacity={0.7}>
                  <BaseTextBold style={styles.closeButtonText}>
                    CLOSE
                  </BaseTextBold>
                </TouchableOpacity>
              )}
            </View>
          </ImageBackground>
        </View>
      </View>
    </Modal>
  );
};

export default VerificationSuccessModal;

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
    alignSelf: 'center',
  },
  title: {
    fontSize: RFValue(15),
    color: GlobalStyles.colors.White,
    marginBottom: RFValue(6),
    textAlign: 'center',
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: RFValue(11),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    lineHeight: RFValue(18),
    textShadowColor: GlobalStyles.colors.Black3,
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  closeButton: {
    marginTop: RFValue(10),
    paddingHorizontal: RFValue(20),
    paddingVertical: RFValue(2),
    borderRadius: RFValue(20),
    backgroundColor: GlobalStyles.colors.White,
    minWidth: wp('60%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Dark_Blue,
  },
});
