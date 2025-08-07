import React, { memo } from 'react';
import {
  Image,
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import useImageLoader from '../../hooks/useImageLoader';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

interface SmartImageProps {
  source: string | number;
  style?: any;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  onLoad?: () => void;
  onError?: (error: any) => void;
  showLoader?: boolean;
  loaderColor?: string;
  loaderSize?: 'small' | 'large' | number;
  useDataUrl?: boolean;
  accessToken?: string;
}

const SmartImage: React.FC<SmartImageProps> = memo(({
  source,
  style,
  resizeMode = 'cover',
  onLoad,
  onError,
  showLoader = true,
  loaderColor = GlobalStyles.colors.Dark_Blue,
  loaderSize = 'small',
  useDataUrl = false,
  accessToken,
}) => {
  const { processedSource, isLoading, hasError, error } = useImageLoader({
    source,
    useDataUrl,
    accessToken,
    enableGlobalLoading: false, // Disable global loading for individual images to prevent conflicts
  });

  const handleLoad = () => {
    onLoad?.();
  };

  const handleError = (error: any) => {
    onError?.(error);
  };

  return (
    <View style={[styles.container, style]}>
      <Image
        source={typeof processedSource === 'string' ? { uri: processedSource } : processedSource}
        style={[styles.image, style]}
        resizeMode={resizeMode}
        onLoad={handleLoad}
        onError={handleError}
      />
      
      {isLoading && showLoader && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator 
            size={loaderSize} 
            color={loaderColor}
          />
        </View>
      )}
      
      {hasError && (
        <View style={[styles.errorContainer, style]}>
          <ActivityIndicator 
            size={loaderSize} 
            color={loaderColor}
          />
        </View>
      )}
    </View>
  );
});

SmartImage.displayName = 'SmartImage';

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
});

export default SmartImage; 