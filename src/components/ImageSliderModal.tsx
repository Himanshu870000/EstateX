import React, { useState, useRef } from "react";
import {
  Modal,
  View,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
} from "react-native";
import Imagepath from "../Utils/imagepath";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const { width } = Dimensions.get("window");

interface ImageSliderModalProps {
  visible: boolean;
  images: string[];
  onClose: () => void;
  startIndex?: number;
}

const ImageSliderModal: React.FC<ImageSliderModalProps> = ({
  visible,
  images,
  onClose,
  startIndex = 0,
}) => {
  const [activeIndex, setActiveIndex] = useState(startIndex);
  const flatListRef = useRef<FlatList>(null);

  const handleScroll = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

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
          initialScrollIndex={startIndex}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => index.toString()}
          onScroll={handleScroll}
          renderItem={({ item }) => (
            <View style={{justifyContent:'center',width:width,alignItems:'center'}}>
              <Image source={{ uri: item?.thumbnail_url }} style={styles.image} resizeMode="cover" />
            </View>
          )}
        />

        {/* Pagination Dots */}
        <View style={styles.dotsContainer}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                activeIndex === index && styles.activeDot,
              ]}
            />
          ))}
        </View>
      </View>
    </Modal>
  );
};

export default ImageSliderModal;


const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black9,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: '90%',
    height: 400,
    borderRadius: 8,
  },
  closeButton: {
    position: "absolute",
    top: 120,
    right: 20,
    zIndex: 10,
  },
  dotsContainer: {
    position: "absolute",
    bottom: 120,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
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
});
