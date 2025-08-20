import React, {ReactNode} from 'react';

import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ImageBackground,
} from 'react-native';

import Imagepath from '../Utils/imagepath';

import {RFValue} from 'react-native-responsive-fontsize';

const {width, height} = Dimensions.get('window');

interface GlassmorphismEffectProps {
  showModal: boolean;

  onPressBackDrop: () => void;

  children: ReactNode;

  modalWidth?: number | string;

  modalHeight?: number | string;

  backgroundImage?: any; // Optional background image
}

const GlassmorphismEffect: React.FC<GlassmorphismEffectProps> = ({
  showModal,

  onPressBackDrop,

  children,

  modalWidth = width * 0.9,

  modalHeight,

  backgroundImage,
}) => {
  if (!showModal) return null;

  return (
    <Modal
      visible={showModal}
      transparent
      animationType="fade"
      onRequestClose={onPressBackDrop}
      statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}>
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={onPressBackDrop}>
          <View style={styles.modalContainer}>
            <ImageBackground
              source={Imagepath.MODAL_BACKGROUND}
              style={[
                styles.backgroundImage, 
                { 
                  width: typeof modalWidth === 'number' ? modalWidth : undefined,
                  height: typeof modalHeight === 'number' ? modalHeight : undefined
                }
              ]}
              resizeMode="cover">
              <View style={styles.innerContainer}>{children}</View>
            </ImageBackground>
          </View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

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

  modalContent: {
    borderRadius: 20,

    padding: 2,

    overflow: 'hidden',
  },

  blurContainer: {
    flex: 1,

    borderRadius: 20,

    overflow: 'hidden',
  },

  innerContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },

  backgroundImage: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    overflow: 'hidden',
  },

  modalContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '90%',
    maxHeight: '80%',
  },
});

export default GlassmorphismEffect;
