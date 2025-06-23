
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

type BackButtonProps = {
  onPress: () => void;
  label?: string;
};

const BackButton: React.FC<BackButtonProps> = ({ onPress, label = 'Back' }) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.backRow}>
      <Ionicons name="chevron-back" size={22} color="#000" />
      <Text style={styles.backText}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  backRow: {
    flexDirection: 'row',width:60,
    marginBottom: 12,
  },
  backText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 4,
  },
});

export default BackButton;
