import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

interface CustomLoaderProps {
  visible: boolean;
}

const CustomLoader: React.FC<CustomLoaderProps> = ({ visible }) => {
  if (!visible) return null;
  return (
    <View style={styles.overlay}>
      <ActivityIndicator size="large" color={GlobalStyles.colors.Dark_Blue} />
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: GlobalStyles.colors.Black3,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
});

export default CustomLoader; 