# Global Image Loading System

A comprehensive solution for handling Google Drive URLs throughout the app with centralized loading management.

## 🎯 **Overview**

This system provides:
- ✅ **Automatic Google Drive URL detection and conversion**
- ✅ **Global loading state management**
- ✅ **Progress tracking for multiple images**
- ✅ **Error handling and fallbacks**
- ✅ **Reusable components and hooks**

## 📁 **File Structure**

```
src/
├── Utils/
│   └── googleDriveUtils.ts          # Google Drive URL utilities
├── hooks/
│   └── useImageLoader.ts            # Custom hook for image loading
├── context/
│   └── ImageLoadingContext.tsx      # Global loading state management
├── components/
│   └── Common/
│       ├── SmartImage.tsx           # Smart image component
│       └── GlobalImageLoader.tsx    # Global loader UI
```

## 🚀 **Setup**

### 1. **Wrap your app with the ImageLoadingProvider**

```typescript
// App.tsx or your root component
import ImageLoadingProvider from './src/context/ImageLoadingContext';
import GlobalImageLoader from './src/components/Common/GlobalImageLoader';

const App = () => {
  return (
    <ImageLoadingProvider>
      <YourAppContent />
      <GlobalImageLoader />
    </ImageLoadingProvider>
  );
};
```

### 2. **Use SmartImage component**

```typescript
import SmartImage from './src/components/Common/SmartImage';

// Replace regular Image components
<SmartImage 
  source="https://drive.google.com/file/d/1G_XqQxzCmikkEnpJxRVeVe8uJL-Cpur6/view?usp=sharing"
  style={styles.image}
  showLoader={true}
  useDataUrl={false} // Set to true for base64 conversion
/>
```

### 3. **Use the hook directly**

```typescript
import useImageLoader from './src/hooks/useImageLoader';

const MyComponent = () => {
  const { processedSource, isLoading, hasError } = useImageLoader({
    source: 'https://drive.google.com/file/d/1G_XqQxzCmikkEnpJxRVeVe8uJL-Cpur6/view?usp=sharing',
    useDataUrl: false,
    enableGlobalLoading: true,
  });

  return (
    <Image 
      source={{ uri: processedSource as string }}
      style={styles.image}
    />
  );
};
```

## 🧩 **Components**

### **SmartImage Component**

A drop-in replacement for React Native's Image component that automatically handles Google Drive URLs.

```typescript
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
```

### **GlobalImageLoader Component**

Shows a modal with loading progress for all images being processed.

```typescript
interface GlobalImageLoaderProps {
  visible?: boolean;
  showProgress?: boolean;
  loaderColor?: string;
  backgroundColor?: string;
}
```

## 🎣 **Hooks**

### **useImageLoader Hook**

Custom hook for processing image URLs with loading state management.

```typescript
const { processedSource, isLoading, hasError, error } = useImageLoader({
  source: 'https://drive.google.com/file/d/...',
  useDataUrl: false,
  accessToken: 'optional-token',
  enableGlobalLoading: true,
});
```

### **useImageLoading Hook**

Access global loading state and controls.

```typescript
const { loadingState, startLoading, finishLoading, resetLoading, setTotalImages } = useImageLoading();
```

## 🔧 **Utilities**

### **Google Drive Utilities**

```typescript
// Check if URL is Google Drive
const isGoogleDrive = isGoogleDriveUrl(url);

// Convert to direct download URL
const directUrl = convertGoogleDriveToDirectUrl(url);

// Get comprehensive URL info
const urlInfo = getGoogleDriveUrlInfo(url);

// Process image URL (handles Google Drive automatically)
const processedUrl = await processImageUrl(url, useDataUrl, accessToken);

// Create data URL from Google Drive
const dataUrl = await createGoogleDriveDataUrl(url, accessToken);
```

## 📊 **Global Loading State**

The system tracks:
- **Total Images**: Number of images being processed
- **Loaded Images**: Successfully loaded images
- **Failed Images**: Images that failed to load
- **Progress Percentage**: Real-time progress calculation

## 🎨 **Usage Examples**

### **Basic Usage**

```typescript
// Simple replacement for Image component
<SmartImage 
  source="https://drive.google.com/file/d/1G_XqQxzCmikkEnpJxRVeVe8uJL-Cpur6/view?usp=sharing"
  style={styles.thumbnail}
/>
```

### **With Custom Loading**

```typescript
<SmartImage 
  source={googleDriveUrl}
  style={styles.image}
  showLoader={true}
  loaderColor="#007AFF"
  loaderSize="large"
  onLoad={() => console.log('Image loaded!')}
  onError={(error) => console.error('Image failed:', error)}
/>
```

### **Batch Processing**

```typescript
const MyComponent = () => {
  const { setTotalImages } = useImageLoading();
  
  useEffect(() => {
    // Set total images for progress tracking
    setTotalImages(imageUrls.length);
  }, [imageUrls]);
  
  return (
    <View>
      {imageUrls.map((url, index) => (
        <SmartImage 
          key={index}
          source={url}
          style={styles.image}
        />
      ))}
    </View>
  );
};
```

### **Direct Hook Usage**

```typescript
const MyComponent = () => {
  const { processedSource, isLoading } = useImageLoader({
    source: googleDriveUrl,
    useDataUrl: true, // Convert to base64
    enableGlobalLoading: false, // Disable global loading for this image
  });

  return (
    <View>
      {isLoading && <ActivityIndicator />}
      <Image source={{ uri: processedSource as string }} />
    </View>
  );
};
```

## 🔄 **Migration Guide**

### **Replace Regular Image Components**

```typescript
// Before
<Image 
  source={{ uri: 'https://drive.google.com/file/d/...' }}
  style={styles.image}
/>

// After
<SmartImage 
  source="https://drive.google.com/file/d/..."
  style={styles.image}
/>
```

### **Update Existing Components**

```typescript
// Before
const [imageUrl, setImageUrl] = useState('');
const [loading, setLoading] = useState(false);

// After
const { processedSource, isLoading } = useImageLoader({
  source: imageUrl,
});
```

## 🎯 **Benefits**

1. **Centralized Loading**: All Google Drive images show in one global loader
2. **Automatic Processing**: No manual URL conversion needed
3. **Progress Tracking**: Real-time progress for multiple images
4. **Error Handling**: Graceful fallbacks and error reporting
5. **Performance**: Efficient processing and caching
6. **Flexibility**: Works with existing Image components or custom implementations

## 🚨 **Important Notes**

- **Google Drive URLs must be public** for this to work
- **Access tokens** are automatically retrieved from AsyncStorage
- **Base64 conversion** increases data size by ~33%
- **Global loading** can be disabled per image if needed
- **Error states** are handled gracefully with fallbacks

This system provides a seamless way to handle Google Drive URLs throughout your app with professional loading states and error handling! 