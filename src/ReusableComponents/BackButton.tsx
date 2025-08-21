import React, {useContext} from 'react';
import {View, TouchableOpacity, StyleSheet, Platform} from 'react-native';
import Imagepath from '../Utils/imagepath';
import BaseTextBold from '../components/Common/BaseTextBold';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';

type BackButtonProps = {
  onPress: () => void;
  label?: string;
};

const BackButton: React.FC<BackButtonProps> = ({onPress, label = 'Back'}) => {
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  return (
    <View style={styles.backRow}>
      <TouchableOpacity onPress={onPress} style={styles.flexRow}>
        {colors.currentTheme == 'light' ? (
          <Imagepath.LEFT_ARROW_SVG width={22} height={22} />
        ) : (
          <Imagepath.LeftArrow_D width={22} height={22} />
        )}
        <BaseTextBold style={styles.backBaseText}>{label}</BaseTextBold>
      </TouchableOpacity>
    </View>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    backRow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical:5,
      backgroundColor:  colors?.currentTheme === 'dark' ? GlobalStyles.colors.BlackBg : GlobalStyles.colors.White,
      // borderColor: 'red',
      // borderWidth:  5,
      zIndex: 10,
      // paddingBottom: 10,
    },
    backBaseText: {
      fontSize: RFValue(14),
      marginLeft: 4,
      textAlignVertical: 'center',
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    flexRow: {flexDirection: 'row', alignItems: 'center'},
  });

export default BackButton;
