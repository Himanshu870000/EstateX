import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const { width } = Dimensions.get('window');

const VerificationSuccessModal = ({ visible }: { visible: boolean }) => {
  return (
    <GlassmorphismEffect showModal={visible} modalHandler={() => { }}>
      <View>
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
    </GlassmorphismEffect>

  );
};

export default VerificationSuccessModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: width * 0.8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.3,
    shadowRadius: 10,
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
  },
  subtitle: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    lineHeight: 20,
  },
});
