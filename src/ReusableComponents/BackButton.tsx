
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Imagepath from '../Utils/imagepath';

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
    position: 'absolute',     // Fix to top
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',  // White background
    zIndex: 10,               // Appear above other content
  },
  backText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 4,
  },
});


export default BackButton;
