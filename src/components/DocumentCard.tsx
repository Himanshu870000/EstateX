import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';

type DocumentCardProps = {
  title: string;
  subtitle: string;
  onPress: () => void;
  imageType: 'doc1' | 'doc2';
};

const DocumentCard: React.FC<DocumentCardProps> = ({
  title,
  subtitle,
  onPress,
  imageType,
}) => {
  const renderImage = () => {
    if (imageType === 'doc1') {
      return <Imagepath.DOC_1_SVG style={styles.image} />;
    } else if (imageType === 'doc2') {
      return <Imagepath.Doc_2_SVG style={styles.image} />;
    }
    return null;
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.BaseTextContainer}>
        <BaseTextBold style={styles.title}>{title}</BaseTextBold>
        <BaseText style={styles.subtitle}>{subtitle}</BaseText>

        {/* View details is clickable */}
        <TouchableOpacity onPress={onPress} style={styles.viewDetails}>
          <BaseTextBold style={styles.viewBaseText}>View details</BaseTextBold>
          <Imagepath.RIGHT_ARROW_CIRCLE_SVG style={styles.iconSpacing} />
        </TouchableOpacity>
      </View>

      {renderImage()}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    alignSelf: 'stretch',
    shadowColor: GlobalStyles.colors.Black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 121,
  },
  BaseTextContainer: {
    zIndex: 1,
  },
  title: {
    fontSize: RFValue(16),
    marginBottom: 4,
  },
  subtitle: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Dark_Grey,
    marginBottom: 10,
  },
  viewDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Blue,
  },
  arrow: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Blue,
    marginLeft: 4,
  },
  image: {
    position: 'absolute',
    bottom: -8,
    right: 4,
    width: 104,
    height: 104,
  },
  iconSpacing: {
    marginLeft: 8,
  },
});

export default DocumentCard;
