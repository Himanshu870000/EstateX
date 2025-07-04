import React, {useRef, useEffect, useState} from 'react';
import {
  View,
  ScrollView,
  Image,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';

const {width} = Dimensions.get('window');

const CarouselCard = ({banner_images_url}:any) => {

const carouselData = [
  {
    image: require('../assets/building.png'),
    title: 'Ramky One Odyssey',
  },
  {
    image: require('../assets/building.png'),
    title: 'Ramky One Harmony',
  },
  {
    image: require('../assets/building.png'),
    title: 'Ramky One Summit',
  },
];

const CarouselCard = ({banner_images_url}: any) => {

  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (currentIndex + 1) % banner_images_url.length;
      scrollRef.current?.scrollTo({x: nextIndex * width, animated: true});
      setCurrentIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  return (
    <View style={styles.carouselWrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}>
        {banner_images_url?.map((item, index) => (
          <View key={index} style={styles.carouselCard}>
            <Image
              source={{uri: item.image_url}}
              style={styles.carouselImage}
            />
            <BaseTextBold style={styles.carouselBaseText}>{item.banner_Heading}</BaseTextBold>
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {banner_images_url?.map((_, index) => (
          <View
            key={index}
            style={index === currentIndex ? styles.dotActive : styles.dot}
          />
        ))}
      </View>
    </View>
  );
};

export default CarouselCard;

const styles = StyleSheet.create({
  carouselWrapper: {
    // marginHorizontal: 16,
    marginBottom: 20,
  },
  carouselCard: {
    width: width - 32,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 4,
  },
  carouselImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  carouselBaseText: {
    position: 'absolute',
    bottom: 24,
    left: 25,
    color: '#fff',
    fontSize: 20,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#d3d3d3',
    marginHorizontal: 3,
  },
  dotActive: {
    width: 16, // 👈 Wider width for active dot
    height: 8,
    borderRadius: 4, // Keep the pill shape
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    marginHorizontal: 4,
  },
});
