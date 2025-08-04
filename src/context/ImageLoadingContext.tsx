import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface ImageLoadingState {
  isLoading: boolean;
  totalImages: number;
  loadedImages: number;
  failedImages: number;
}

interface ImageLoadingContextType {
  loadingState: ImageLoadingState;
  startLoading: () => void;
  finishLoading: (success: boolean) => void;
  resetLoading: () => void;
  setTotalImages: (total: number) => void;
}

const ImageLoadingContext = createContext<ImageLoadingContextType | undefined>(undefined);

export const useImageLoading = () => {
  const context = useContext(ImageLoadingContext);
  if (!context) {
    throw new Error('useImageLoading must be used within an ImageLoadingProvider');
  }
  return context;
};

interface ImageLoadingProviderProps {
  children: ReactNode;
}

export const ImageLoadingProvider: React.FC<ImageLoadingProviderProps> = ({ children }) => {
  const [loadingState, setLoadingState] = useState<ImageLoadingState>({
    isLoading: false,
    totalImages: 0,
    loadedImages: 0,
    failedImages: 0,
  });

  const startLoading = useCallback(() => {
    setLoadingState(prev => ({
      ...prev,
      isLoading: true,
    }));
  }, []);

  const finishLoading = useCallback((success: boolean) => {
    setLoadingState(prev => {
      const newLoadedImages = success ? prev.loadedImages + 1 : prev.loadedImages;
      const newFailedImages = success ? prev.failedImages : prev.failedImages + 1;
      const totalProcessed = newLoadedImages + newFailedImages;
      
      return {
        ...prev,
        loadedImages: newLoadedImages,
        failedImages: newFailedImages,
        isLoading: totalProcessed < prev.totalImages,
      };
    });
  }, []);

  const resetLoading = useCallback(() => {
    setLoadingState({
      isLoading: false,
      totalImages: 0,
      loadedImages: 0,
      failedImages: 0,
    });
  }, []);

  const setTotalImages = useCallback((total: number) => {
    setLoadingState(prev => ({
      ...prev,
      totalImages: total,
      isLoading: total > 0,
      loadedImages: 0,
      failedImages: 0,
    }));
  }, []);

  const value: ImageLoadingContextType = {
    loadingState,
    startLoading,
    finishLoading,
    resetLoading,
    setTotalImages,
  };

  return (
    <ImageLoadingContext.Provider value={value}>
      {children}
    </ImageLoadingContext.Provider>
  );
};

export default ImageLoadingProvider; 