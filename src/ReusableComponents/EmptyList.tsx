// components/EmptyList.tsx
import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { SvgProps } from 'react-native-svg';
import { wp } from '../Utils/Responsive';
import BaseTextBold from '../components/Common/BaseTextBold';
import BaseText from '../components/Common/BaseText';
import { RFValue } from 'react-native-responsive-fontsize';

interface EmptyListProps {
  title: string;
  description: string;
  SvgIcon: React.FC<SvgProps> | any; // Can be SVG component or PNG require
}

const EmptyList: React.FC<EmptyListProps> = ({ title, description, SvgIcon }) => {
  const isSvgComponent = typeof SvgIcon === 'function';

  return (
    <View style={styles.container}>
      {isSvgComponent ? (
        <SvgIcon width={127} height={127} />
      ) : (
        <Image source={SvgIcon} style={{ width: 127, height: 127, resizeMode: 'contain' }} />
      )}
      <BaseTextBold style={styles.title}>{title}</BaseTextBold>
      <BaseText style={styles.description}>{description}</BaseText>
    </View>
  );
};

export default EmptyList;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 40,
  },
  title: {
    fontSize: RFValue(14),
    fontWeight: '600',
    color: '#000',
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
    paddingHorizontal:wp('5')

  },
  description: {
    fontSize: RFValue(12),
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal:wp('5')
  },
});
