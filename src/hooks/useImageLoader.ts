import { useState, useEffect, useCallback, useRef } from 'react';
import {
  isGoogleDriveUrl,
  processImageUrl,
  createGoogleDriveDataUrl,
} from '../Utils/googleDriveUtils';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SFDC_AUTH_TOKEN } from '../constants/async_constants';
import { useImageLoading } from '../context/ImageLoadingContext';

interface UseImageLoaderProps {
  source: string | number;
  useDataUrl?: boolean;
  accessToken?: string;
  enableGlobalLoading?: boolean;
}

interface UseImageLoaderReturn {
  processedSource: string | number;
  isLoading: boolean;
  hasError: boolean;
  error: string | null;
}

export const useImageLoader = ({
  source,
  useDataUrl = false,
  accessToken,
  enableGlobalLoading = true,
}: UseImageLoaderProps): UseImageLoaderReturn => {
  const [processedSource, setProcessedSource] = useState<string | number>(source);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const processingRef = useRef(false);

  // Get global loading context
  const { startLoading, finishLoading } = useImageLoading();

  // Memoize the processing function to prevent infinite re-renders
  const processImage = useCallback(async () => {
    // Prevent multiple simultaneous processing
    if (processingRef.current) return;
    processingRef.current = true;

    // Only process string URLs
    if (typeof source === 'string') {
      const url = source;
      
      // Check if it's a Google Drive URL
      if (isGoogleDriveUrl(url)) {
        setIsLoading(true);
        setHasError(false);
        setError(null);
        
        // Start global loading if enabled
        if (enableGlobalLoading) {
          startLoading();
        }
        
        try {
          // Get access token if not provided
          let token = accessToken;
          if (!token) {
            token = await AsyncStorage.getItem(SFDC_AUTH_TOKEN) || undefined;
          }
          
          // Process the URL
          let finalUrl = url;
          if (useDataUrl) {
            // Convert to data URL
            const dataUrl = await createGoogleDriveDataUrl(url, token);
            if (dataUrl) {
              finalUrl = dataUrl;
            } else {
              // Fallback to direct URL
              finalUrl = await processImageUrl(url, false, token);
            }
          } else {
            // Convert to direct URL
            finalUrl = await processImageUrl(url, false, token);
          }
          
          setProcessedSource(finalUrl);
          setIsLoading(false);
          
          // Finish global loading with success
          if (enableGlobalLoading) {
            finishLoading(true);
          }
        } catch (err) {
          console.error('Error processing Google Drive URL:', err);
          setHasError(true);
          setError(err instanceof Error ? err.message : 'Unknown error');
          setIsLoading(false);
          
          // Finish global loading with failure
          if (enableGlobalLoading) {
            finishLoading(false);
          }
        }
      } else {
        // Not a Google Drive URL, use as is
        setProcessedSource(url);
      }
    } else {
      // Handle non-string sources (local images)
      setProcessedSource(source);
    }
    
    processingRef.current = false;
  }, [source, useDataUrl, accessToken, enableGlobalLoading, startLoading, finishLoading]);

  useEffect(() => {
    processImage();
  }, [processImage]);

  return {
    processedSource,
    isLoading,
    hasError,
    error,
  };
};

export default useImageLoader; 