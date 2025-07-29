import React, { ReactNode } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import LinearGradient from 'react-native-linear-gradient';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';

const { height, width } = Dimensions.get('screen');

interface GlassmorphismEffectProps {
  showModal: boolean;
  modalHandler: () => void;
  children: ReactNode;
  onPressBackDrop?:()=>void
}

const GlassmorphismEffect: React.FC<GlassmorphismEffectProps> = ({
  showModal,
  modalHandler,
  children,
  onPressBackDrop
}) => {
  if (!showModal) return null;

  return (
    <Modal
      animationType="fade"
      transparent
      visible={showModal}
      onRequestClose={modalHandler}
      statusBarTranslucent={true}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}>
        <TouchableWithoutFeedback onPress={onPressBackDrop}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.modalContent}>
                <LinearGradient
                  colors={['#6978FF', '#FFFFFFE6', '#FFFFFF80', '#0DDCAA']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.gradientBorder}
                >
                  <BlurView
                    style={styles.blurContainer}
                    blurType="dark"
                    blurAmount={10}
                    reducedTransparencyFallbackColor="transparent"
                  >
                    <View style={styles.innerContainer}>
                      {children}
                    </View>
                  </BlurView>
                </LinearGradient>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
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
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: GlobalStyles.colors.Slight_Dim,
  },
  modalContent: {
    width: '85%',
    maxHeight: '80%',
  },
  gradientBorder: {
    borderRadius: 18,
    padding: 4,
  },
  blurContainer: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  innerContainer: {
    padding: 30,
    borderRadius: 18,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
});

export default GlassmorphismEffect;
