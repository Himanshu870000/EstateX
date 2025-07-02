import React, { ReactNode } from 'react';
import { Text, StyleSheet, TextProps, TextStyle } from 'react-native';
import { FontFamily } from '../../Utils/fontStyle';

interface BaseTextBoldProps extends TextProps {
  children: ReactNode;
  style?: TextStyle;
}

const BaseTextBold: React.FC<BaseTextBoldProps> = ({ children, style, ...otherProps }) => (
  <Text style={[styles.defaultStyle, style]} {...otherProps}>
    {children}
  </Text>
);

const styles = StyleSheet.create({
  defaultStyle: {
    fontFamily: 'SF-Pro-Display-Bold',
    color: '#000000',
  },
});

export default BaseTextBold;
