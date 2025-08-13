// components/EmptyList.tsx
import React, {useContext} from 'react';
import {View, Image, Text, StyleSheet} from 'react-native';
import {SvgProps} from 'react-native-svg';
import {wp} from '../Utils/Responsive';
import BaseTextBold from '../components/Common/BaseTextBold';
import BaseText from '../components/Common/BaseText';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';

interface EmptyListProps {
  title: string;
  description: string;
  SvgIcon: React.FC<SvgProps>; // Pass SVG component directly
  width?: number;
  height?: number;
  titleFont?: number;
  subTitleFont?: number;
}

const EmptyList: React.FC<EmptyListProps> = ({
  title,
  description,
  SvgIcon,
  width = 127,
  height = 127,
  titleFont=16, subTitleFont=16
}) => {
  const {colors} = useContext(ThemeContext);
  const styles = style(colors,titleFont, subTitleFont);

  const renderSvgIcon = () => {
    if (!SvgIcon) return null;

    try {
      // Check if SvgIcon is a valid React component
      if (typeof SvgIcon === 'function' || typeof SvgIcon === 'object') {
        return <SvgIcon width={width} height={height} />;
      }
      return null;
    } catch (error) {
      console.error('Error rendering SVG icon:', error);
      return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={{width, height, alignItems: 'center', justifyContent: 'center'}}>
        {renderSvgIcon()}
      </View>
      <BaseTextBold style={styles.title}>{title}</BaseTextBold>
      <BaseText style={styles.description}>{description}</BaseText>
    </View>
  );
};

export default EmptyList;


const style = (colors: any,titleFont:number, subTitleFont:number) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 40,
  },
  title: {
    fontSize: RFValue(titleFont),
    fontWeight: '700',
    color: colors.text1,
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
    paddingHorizontal:wp('4')

  },
  description: {
    fontSize: RFValue(subTitleFont),
    color: colors.text1,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal:wp('3')
  },
});
