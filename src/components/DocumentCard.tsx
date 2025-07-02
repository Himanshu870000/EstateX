import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import BaseText from './Common/BaseText';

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
        <BaseText style={styles.title}>{title}</BaseText>
        <BaseText style={styles.subtitle}>{subtitle}</BaseText>

        {/* View details is clickable */}
        <TouchableOpacity onPress={onPress} style={styles.viewDetails}>
          <BaseText style={styles.viewBaseText}>View details</BaseText>
          <Imagepath.RIGHT_ARROW_CIRCLE_SVG style={styles.iconSpacing} />
        </TouchableOpacity>
      </View>

      {renderImage()}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    alignSelf: 'stretch',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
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
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#000',
  },
  subtitle: {
    fontSize: 12,
    color: '#555',
    marginBottom: 10,
  },
  viewDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewBaseText: {
    fontSize: 14,
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: 'bold',
  },
  arrow: {
    fontSize: 14,
    color: '#007AFF',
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
