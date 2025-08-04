import React, { useState, useRef, useEffect } from "react";
import {
  Modal,
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Image,
} from "react-native";
import Imagepath from "../Utils/imagepath";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SFDC_AUTH_TOKEN } from '../constants/async_constants';
import { WebView } from 'react-native-webview';
import BaseText from './Common/BaseText';

const { width, height } = Dimensions.get("window");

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
  const [webViewErrors, setWebViewErrors] = useState<{[key: number]: boolean}>({});
  const [imageErrors, setImageErrors] = useState<{[key: number]: boolean}>({});

  // Reset error states when modal opens
  useEffect(() => {
    if (visible) {
      console.log('Modal opened, resetting error states');
      setWebViewErrors({});
      setImageErrors({});
    }
  }, [visible]);

  const handleScroll = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  const handleWebViewError = (index: number) => {
    console.log('WebView failed for index:', index, 'falling back to Image component');
    setWebViewErrors(prev => ({ ...prev, [index]: true }));
  };

  const handleImageError = (index: number) => {
    console.log('Image component also failed for index:', index, 'showing placeholder');
    setImageErrors(prev => ({ ...prev, [index]: true }));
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
          renderItem={({ item, index }) => {
            console.log('Rendering modal image:', index, 'URL:', item?.thumbnail_url);

            // Use the original URL (without access token) for fallback
            const originalUrl = item?.original_url || item?.thumbnail_url;
            const webViewUrl = item?.thumbnail_url;
            const hasWebViewError = webViewErrors[index];
            const hasImageError = imageErrors[index];

            console.log('Using WebView URL with access token:', webViewUrl);
            console.log('Original URL for fallback:', originalUrl);
            console.log('WebView error for this index:', hasWebViewError);
            console.log('Image error for this index:', hasImageError);

            // If both WebView and Image failed, show placeholder
            if (hasWebViewError && hasImageError) {
              return (
                <View style={{justifyContent:'center',width:width,alignItems:'center', borderWidth:1, borderColor:'red', zIndex: 999, height: height * 0.75 }}>
                  <View style={[styles.image, { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' }]}>
                    <BaseText style={{ color: '#666', textAlign: 'center' }}>
                      Image not available
                    </BaseText>
                  </View>
                </View>
              );
            }

            // // If WebView failed, use Image component with access token
            // if (hasWebViewError) {
            //   return (
            //     <View style={{justifyContent:'center',width:width,alignItems:'center', borderWidth:1, borderColor:'red', zIndex: 999, height: height * 0.75 }}>
            //       <Image
            //         source={{ uri: webViewUrl }} // Try with access token first
            //         style={[styles.image, { backgroundColor: 'transparent' }]}
            //         resizeMode="contain"
            //         onError={(error) => {
            //           console.error('Image component failed for index:', index, error);
            //           handleImageError(index);
            //         }}
            //         onLoad={() => {
            //           console.log('Image component loaded successfully for index:', index);
            //         }}
            //       />
            //     </View>
            //   );
            // }

            return (
              <WebView
                key={`webview-${index}-${webViewUrl}`} // Force re-render when URL changes
                source={{ uri: webViewUrl }}
                style={[styles.image, { backgroundColor: 'transparent', width: width * 0.9, height: height * 0.75 }]}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                startInLoadingState={true}
                renderLoading={() => {
                  console.log('Modal WebView loading for index:', index);
                  return (
                    <View style={[styles.image, styles.loadingContainer]}>
                      <ActivityIndicator size="large" color={GlobalStyles.colors.White} />
                    </View>
                  );
                }}
                onLoad={() => {
                  console.log('Modal WebView loaded successfully for index:', index);
                }}
                onError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.error('Modal WebView error for index:', index, nativeEvent);
                  handleWebViewError(index);
                }}
                onHttpError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.error('Modal WebView HTTP error for index:', index, nativeEvent);
                  handleWebViewError(index);
                }}
              />
            );
          }}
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
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 0,
  },
  image: {
    width: width * 0.9,
    height: height * 0.75,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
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
