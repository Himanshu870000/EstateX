import React, {useContext, useState} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BaseText from '../components/Common/BaseText';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';

type DropdownProps = {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  style?: ViewStyle;
  TextStyle?: TextStyle;
  isIconRight: boolean;
  dropdownWrapperStyle?: ViewStyle;
};

const FilterDropdown: React.FC<DropdownProps> = ({
  options,
  selected,
  onSelect,
  style,
  TextStyle,
  isIconRight = false,
  dropdownWrapperStyle,
}) => {
  const [visible, setVisible] = useState(false);

  const toggle = () => setVisible(!visible);
  const {colors} = useContext(ThemeContext);
  const styles = styled(colors);

  const handleSelect = (item: string) => {
    onSelect(item);
    setVisible(false);
  };

  return (
    <View style={[styles.dropdownWrapper, dropdownWrapperStyle]}>
      <TouchableOpacity onPress={toggle} style={[styles.card, style]}>
        <BaseText style={[styles.cardBaseText, TextStyle]}>{selected}</BaseText>
        {isIconRight &&
          (colors?.currentTheme === 'dark' ? (
            <Imagepath.DownArrow_D width={16} height={16} />
          ) : (
            <Imagepath.DOWN_ARROW_SVG width={16} height={16} />
          ))}
      </TouchableOpacity>

      {visible && (
        <View style={styles.dropdownCard}>
          {options.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => handleSelect(item)}
              style={styles.dropdownItem}>
              <BaseText style={styles.dropdownBaseText}>{item}</BaseText>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

export default FilterDropdown;

const styled = (colors: any) =>
  StyleSheet.create({
    dropdownWrapper: {
      position: 'relative',
      zIndex: 10,
      marginBottom: 12,
      // backgroundColor:colors.background
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: GlobalStyles.colors.White,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Silver_Gray,
      // elevation: 2,
    },
    cardBaseText: {
      flex: 1,
      fontSize: RFValue(12),
      color: colors.text2,
    },
    dropdownCard: {
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      backgroundColor: colors.bgcard,
      borderRadius: 8,
      marginTop: 6,
      paddingVertical: 4,
      elevation: 4,
      shadowColor: GlobalStyles.colors.Black,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.2,
      shadowRadius: 4,
      zIndex: 10,
      borderWidth: 1,
      borderColor: colors.BorderColor,
    },
    dropdownItem: {
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    dropdownBaseText: {
      fontSize: RFValue(14),
      color: colors.text2,
    },
  });
