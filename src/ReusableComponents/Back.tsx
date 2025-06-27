// src/ReusableComponents/Back.tsx
import React from "react";
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import Imagepath from "../Utils/imagepath";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";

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
    paddingTop: 20,
    paddingLeft:10,
    paddingBottom:10,
    backgroundColor:GlobalStyles.colors.White
  },
  backText: {
    marginLeft: 2,
    fontSize: 16,
    fontWeight: '500',
    paddingLeft:0
  }
});
