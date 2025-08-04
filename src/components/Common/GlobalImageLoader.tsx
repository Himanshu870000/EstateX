import React, { memo } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Modal,
} from 'react-native';
import { useImageLoading } from '../../context/ImageLoadingContext';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { RFValue } from 'react-native-responsive-fontsize';

interface GlobalImageLoaderProps {
  visible?: boolean;
  showProgress?: boolean;
  loaderColor?: string;
  backgroundColor?: string;
}

const GlobalImageLoader: React.FC<GlobalImageLoaderProps> = memo(({
  visible = true,
  showProgress = true,
  loaderColor = GlobalStyles.colors.Dark_Blue,
  backgroundColor = 'rgba(0, 0, 0, 0.7)',
}) => {
  const { loadingState } = useImageLoading();

  if (!visible || !loadingState.isLoading) {
    return null;
  }

  const progress = loadingState.totalImages > 0 
    ? Math.round((loadingState.loadedImages / loadingState.totalImages) * 100)
    : 0;

  return (
    <Modal
      transparent={true}
      visible={loadingState.isLoading}
      animationType="fade"
    >
      <View style={[styles.container, { backgroundColor }]}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator 
            size="large" 
            color={loaderColor}
          />
          
          {showProgress && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                Loading Images...
              </Text>
              <Text style={styles.progressDetails}>
                {loadingState.loadedImages} of {loadingState.totalImages} loaded
              </Text>
              <Text style={styles.progressPercentage}>
                {progress}%
              </Text>
              
              {loadingState.failedImages > 0 && (
                <Text style={styles.errorText}>
                  {loadingState.failedImages} failed to load
                </Text>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
});

GlobalImageLoader.displayName = 'GlobalImageLoader';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContainer: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    minWidth: 200,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  progressContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  progressText: {
    fontSize: RFValue(16),
    fontWeight: 'bold',
    color: GlobalStyles.colors.Black,
    marginBottom: 8,
  },
  progressDetails: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Black,
    marginBottom: 4,
  },
  progressPercentage: {
    fontSize: RFValue(18),
    fontWeight: 'bold',
    color: GlobalStyles.colors.Dark_Blue,
    marginBottom: 4,
  },
  errorText: {
    fontSize: RFValue(12),
    color: '#ff4444',
    marginTop: 4,
  },
});

export default GlobalImageLoader; 