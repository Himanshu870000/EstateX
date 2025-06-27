
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';

type BackButtonProps = {
  onPress: () => void;
  label?: string;
};

const BackButton: React.FC<BackButtonProps> = ({ onPress, label = 'Back' }) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.backRow}>
      <Imagepath.LEFT_ARROW_SVG width={22} height={22} />
      <Text style={styles.backText}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  backRow: {
   flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingLeft:10,
    paddingBottom:10,
    backgroundColor:GlobalStyles.colors.White     
  },
  backText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 4,
  },
});


export default BackButton;
