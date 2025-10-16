import React, { useState, useRef } from 'react';

import {
  Modal,
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  Text,
} from 'react-native';

import Imagepath from '../Utils/imagepath';

import GlobalStyles from '../assets/GlobalStyles/ColorCode';

import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';

import SmartImage from './Common/SmartImage';

const { width } = Dimensions.get('window');

interface ImageSliderModalProps {
  visible: boolean;

  images: any[];

  onClose: () => void;

  startIndex?: number;
}

const ImageSliderModal: React.FC<ImageSliderModalProps> = ({
  visible,

  images,

  onClose,

  startIndex = 0,
}) => {
  // Ensure startIndex is within bounds
  const validStartIndex = Math.min(Math.max(0, startIndex), (images?.length || 1) - 1);
  const [activeIndex, setActiveIndex] = useState(validStartIndex);

  const flatListRef = useRef<FlatList>(null);

  const handleScroll = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);

    setActiveIndex(index);
  };

  // Handle empty images array
  if (!images || images.length === 0) {
    return (
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Imagepath.CLOSE_SVG width={28} height={28} />
          </TouchableOpacity>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No images available</Text>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        {/* Close Button */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Imagepath.CLOSE_SVG width={28} height={28} />
        </TouchableOpacity>

        {/* Image Slider */}
        <FlatList
          ref={flatListRef}
          data={images}
          horizontal
          pagingEnabled
          initialScrollIndex={validStartIndex}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => index.toString()}
          onScroll={handleScroll}
          renderItem={({ item }) => (
            <View
              style={{
                justifyContent: 'center',
                width: width,
                alignItems: 'center',
              }}>
              <SmartImage
                source={item?.thumbnail_url || item?.image_url || item || ''}
                style={styles.image}
                resizeMode="cover"
                showLoader={true}
                useDataUrl={false}
                onLoad={() => {
                  // console.log('ImageSliderModal: Image loaded successfully:', item?.thumbnail_url || item?.image_url || item)
                }}
                onError={(error) => console.error('ImageSliderModal: Image failed to load:', item?.thumbnail_url || item?.image_url || item, error)}
              />
            </View>
          )}
        />

        {/* Pagination Dots */}
        {images.length > 1 && (
          <View style={styles.dotsContainer}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[styles.dot, activeIndex === index && styles.activeDot]}
              />
            ))}
          </View>
        )}
      </View>
    </Modal>
  );
};

export default ImageSliderModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '90%',
    height: 400,
    borderRadius: 8,
    marginLeft:12
  },
  closeButton: {
    position: 'absolute',
    top: 120,
    right: 20,
    zIndex: 10,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 120,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
    backgroundColor: GlobalStyles.colors.Dark_Grey,
  },
  activeDot: {
    backgroundColor: GlobalStyles.colors.Dodger_blue,
    width: 10,
    height: 10,
  },
  emptyContainer: {
    marginTop: hp(10),
    padding: wp(5),
    backgroundColor: GlobalStyles.colors.Light_Grey,
    borderRadius: 8,
  },
  emptyText: {
    color: GlobalStyles.colors.Dark_Grey,
    fontSize: hp(2),
    textAlign: 'center',
  },
});
