import React from 'react';
import {View, TouchableOpacity, StyleSheet} from 'react-native';
import Imagepath from '../Utils/imagepath';
import BaseTextBold from '../components/Common/BaseTextBold';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';

type BackButtonProps = {
  onPress: () => void;
  label?: string;
};

const BackButton: React.FC<BackButtonProps> = ({onPress, label = 'Back'}) => {
  return (
    <View style={styles.backRow}>
      <TouchableOpacity
        onPress={onPress}
        style={styles.flexRow}>
        <Imagepath.LEFT_ARROW_SVG width={22} height={22} />
        <BaseTextBold style={styles.backBaseText}>{label}</BaseTextBold>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  backRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: GlobalStyles.colors.White,
    zIndex: 10,
    paddingBottom: 20,
  },
  backBaseText: {
    fontSize: RFValue(14),
    marginLeft: 4,
    textAlignVertical: 'center',
  },
  flexRow: {flexDirection: 'row', alignItems: 'center'},
});

export default BackButton;
