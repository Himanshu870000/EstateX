// src/ReusableComponents/Back.tsx
import React from "react";
import { View, Text, StyleSheet } from 'react-native';
import Imagepath from "../Utils/imagepath";

const Back = () => {
  return (
    <View style={styles.row}>
      <Imagepath.LEFT_ARROW_SVG width={24} height={24} />
      <Text style={styles.backText}>Back</Text>
    </View>
  );
};

export default Back;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  backText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500'
  }
});
