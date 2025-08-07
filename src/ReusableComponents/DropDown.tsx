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
import BaseTextBold from '../components/Common/BaseTextBold';
import {ThemeContext} from '../theme/ThemeProvider';

type DropdownProps = {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  style?: ViewStyle;
  TextStyle?: BaseTextStyle;
};

const Dropdown: React.FC<DropdownProps> = ({
  options,
  selected,
  onSelect,
  style,
  TextStyle,
}) => {
  const [visible, setVisible] = useState(false);

  const toggle = () => setVisible(!visible);

  const handleSelect = (item: string) => {
    onSelect(item);
    setVisible(false);
  };
  const {colors} = useContext(ThemeContext);
  const styles = styled(colors);

  return (
    <View style={styles.dropdownWrapper}>
      <TouchableOpacity onPress={toggle} style={[styles.card, style]}>
        {colors.currentTheme == 'light' ? (
          <Imagepath.DOWN_ARROW_SVG />
        ) : (
          <Imagepath.DownArrow_D />
        )}
        <BaseTextBold style={[styles.cardBaseText, TextStyle]}>
          {selected}
        </BaseTextBold>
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

export default Dropdown;

const styled = (colors: any) => StyleSheet.create({
  dropdownWrapper: {
    position: 'relative',
    zIndex: 10,
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.Light_Grey,
    paddingHorizontal: 12,
    paddingVertical: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.BorderColor,
    elevation: 2,
  },
  cardBaseText: {
    flex: 1,
    fontSize: RFValue(12),
    color: colors.text1,
    marginLeft: 10,
    color: '#222',
    // paddingHorizontal: 15,
  },
  dropdownCard: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: colors.Light_Grey,
    borderWidth:1,
    borderColor:colors.BorderColor,
    borderRadius: 8,
    marginTop: 6,
    paddingVertical: 4,
    elevation: 4,
    shadowColor: GlobalStyles.colors.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownBaseText: {
    fontSize: RFValue(14),
    color: colors.text3,
  },
});
