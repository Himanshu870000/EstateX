import React, {useState} from 'react';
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

  return (
    <View style={styles.dropdownWrapper}>
      <TouchableOpacity onPress={toggle} style={[styles.card, style]}>
        <Imagepath.DOWN_ARROW_SVG />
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

const styles = StyleSheet.create({
  dropdownWrapper: {
    position: 'relative',
    zIndex: 10,
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GlobalStyles.colors.White,
    paddingHorizontal: 12,
    paddingVertical: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Silver_Gray,
    elevation: 2,
  },
  cardBaseText: {
    flex: 1,
    fontSize: RFValue(12),
    // color: GlobalStyles.colors.Dark_Grey,
    marginLeft: 10,
    color: '#222',
    // paddingHorizontal: 15,
  },
  dropdownCard: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: GlobalStyles.colors.White,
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
  },
});
