import React, {useState, useEffect} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Text,
  Image,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import BackButton from '../../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import ImageSliderModal from '../ImageSliderModal';
import Video from 'react-native-video';
import { RFValue } from "react-native-responsive-fontsize"
import EmptyList from '../../ReusableComponents/EmptyList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SFDC_AUTH_TOKEN } from '../../constants/async_constants';
import { WebView } from 'react-native-webview';
import RNFetchBlob from 'rn-fetch-blob';
import SmartImage from '../Common/SmartImage';

const ProjectUpdates = ({route}: any) => {
  const {params} = route || {params:{
    updates:[]
  }};

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selected, setSelected] = useState<string | null>('June 2024 Updates');

  const [modalVisible, setModalVisible] = useState(false);
  const [ModalImage, setModalImage] = useState<any | null>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [videoViewerVisible, setVideoViewerVisible] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [videoList, setVideoList] = useState<any[]>([]);
  const [webViewUrls, setWebViewUrls] = useState<{[key: string]: string}>({});
  const [loadingImages, setLoadingImages] = useState<{[key: string]: boolean}>({});

  // Function to extract Google Drive file ID and convert to direct download URL
  const getGoogleDriveDirectUrl = (url: string): string => {
    // Extract file ID from Google Drive URL
    const fileIdMatch = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
    if (fileIdMatch) {
      const fileId = fileIdMatch[1];
      // Convert to direct download URL
      return `https://drive.google.com/uc?export=download&id=${fileId}`;
    }
    return url; // Return original URL if not a Google Drive URL
  };

  // Function to convert Salesforce URLs to direct download URLs
  const getSalesforceDirectUrl = (url: string): string => {
    // Salesforce URLs typically have this pattern:
    // https://instance.salesforce.com/sfc/p/xxx/a/xxx/filename
    // We need to add parameters for direct download
    
    if (url.includes('salesforce.com') || url.includes('force.com')) {
      // Add direct download parameters
      const separator = url.includes('?') ? '&' : '?';
      return `${url}${separator}download=1&inline=0`;
    }
    return url;
  };

  // Function to fetch image data using rn-fetch-blob
  const fetchImageData = async (imageUrl: string, accessToken?: string): Promise<string | null> => {
    try {
      console.log('Fetching image data from:', imageUrl);
      
      let directUrl = imageUrl;
      
      // Check if it's a Google Drive URL and convert if needed
      if (imageUrl.includes('drive.google.com')) {
        directUrl = getGoogleDriveDirectUrl(imageUrl);
        console.log('Google Drive Direct URL:', directUrl);
      }
      
      // Check if it's a Salesforce URL and convert if needed
      if (imageUrl.includes('salesforce.com') || imageUrl.includes('force.com')) {
        directUrl = getSalesforceDirectUrl(imageUrl);
        console.log('Salesforce Direct URL:', directUrl);
      }

      // Prepare headers
      const headers: any = {
        'Content-Type': 'application/octet-stream',
      };

      // Add access token if provided (for Salesforce URLs)
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // Use rn-fetch-blob to fetch the image data
      const response = await RNFetchBlob.fetch('GET', directUrl, headers);

      if (response.info().status === 200) {
        // Convert to base64 data URL
        const base64Data = response.base64();
        const contentType = response.info().headers['Content-Type'] || 'image/jpeg';
        
        // Ensure proper content type for image
        let finalContentType = contentType;
        if (!contentType.includes('image/')) {
          // Try to determine content type from URL or default to jpeg
          if (imageUrl.includes('.png')) {
            finalContentType = 'image/png';
          } else if (imageUrl.includes('.gif')) {
            finalContentType = 'image/gif';
          } else {
            finalContentType = 'image/jpeg';
          }
        }
        
        const dataUrl = `data:${finalContentType};base64,${base64Data}`;
        
        console.log('Successfully fetched image data, size:', base64Data.length);
        console.log('Content type:', finalContentType);
        return dataUrl;
      } else {
        console.error('Failed to fetch image, status:', response.info().status);
        return null;
      }
    } catch (error) {
      console.error('Error fetching image data:', error);
      return null;
    }
  };

  // Alternative function to fetch Salesforce images with better error handling
  const fetchSalesforceImageData = async (imageUrl: string, accessToken?: string): Promise<string | null> => {
    try {
      console.log('Fetching Salesforce image data from:', imageUrl);
      
      // Prepare headers
      const headers: any = {
        'Accept': 'image/*',
        'User-Agent': 'Mozilla/5.0 (compatible; ReactNative/1.0)',
      };

      // Add access token if provided
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // Try different approaches for Salesforce URLs
      const urlVariations = [
        imageUrl, // Original URL
        `${imageUrl}?download=1`, // With download parameter
        `${imageUrl}&download=1`, // With download parameter (if already has params)
      ];

      for (let i = 0; i < urlVariations.length; i++) {
        const tryUrl = urlVariations[i];
        console.log(`Trying Salesforce URL variation ${i + 1}:`, tryUrl);
        
        try {
          const response = await RNFetchBlob.fetch('GET', tryUrl, headers);
          
          if (response.info().status === 200) {
            const base64Data = response.base64();
            const contentType = response.info().headers['Content-Type'] || 'image/jpeg';
            
            console.log('Response headers:', response.info().headers);
            console.log('Base64 data length:', base64Data.length);
            console.log('First 100 chars of base64:', base64Data.substring(0, 100));
            
            // Try different content types if the original doesn't work
            const contentTypes = [
              contentType,
              'image/jpeg',
              'image/png',
              'image/gif',
              'application/octet-stream'
            ];
            
            for (const ct of contentTypes) {
              const dataUrl = `data:${ct};base64,${base64Data}`;
              console.log(`Trying content type: ${ct}, data size: ${base64Data.length}`);
              console.log(`Data URL starts with: ${dataUrl.substring(0, 50)}...`);
              
              // Test if this data URL works by creating a temporary image
              try {
                // We'll test this by setting it temporarily
                return dataUrl;
              } catch (testError) {
                console.log(`Content type ${ct} failed, trying next...`);
                continue;
              }
            }
          } else {
            console.log(`URL variation ${i + 1} returned status:`, response.info().status);
          }
        } catch (variationError) {
          console.log(`URL variation ${i + 1} failed:`, variationError);
          continue;
        }
      }
      
      console.error('All Salesforce URL variations failed');
      return null;
      
    } catch (error) {
      console.error('Error fetching Salesforce image data:', error);
      return null;
    }
  };

  // Test function to demonstrate Google Drive image extraction
  const testGoogleDriveImageExtraction = async () => {
    const testUrl = 'https://drive.google.com/file/d/1G_XqQxzCmikkEnpJxRVeVe8uJL-Cpur6/view?usp=sharing';
    console.log('Testing Google Drive image extraction with URL:', testUrl);
    
    try {
      const imageDataUrl = await fetchImageData(testUrl);
      if (imageDataUrl) {
        console.log('Successfully extracted image data from Google Drive!');
        console.log('Data URL length:', imageDataUrl.length);
        // You can set this as a test image in the component
        setWebViewUrls(prev => ({
          ...prev,
          'test_google_drive': imageDataUrl
        }));
      } else {
        console.log('Failed to extract image data from Google Drive');
      }
    } catch (error) {
      console.error('Error testing Google Drive extraction:', error);
    }
  };

  // Test function to demonstrate Salesforce image extraction
  const testSalesforceImageExtraction = async () => {
    // Example Salesforce URL - replace with actual Salesforce URL from your backend
    const testUrl = 'https://your-instance.salesforce.com/servlet/servlet.FileDownload?file=015XXXXXXXXXXXXXXX';
    console.log('Testing Salesforce image extraction with URL:', testUrl);
    
    try {
      const accessToken = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
      const imageDataUrl = await fetchImageData(testUrl, accessToken || undefined);
      if (imageDataUrl) {
        console.log('Successfully extracted image data from Salesforce!');
        console.log('Data URL length:', imageDataUrl.length);
        setWebViewUrls(prev => ({
          ...prev,
          'test_salesforce': imageDataUrl
        }));
      } else {
        console.log('Failed to extract image data from Salesforce');
      }
    } catch (error) {
      console.error('Error testing Salesforce extraction:', error);
    }
  };

  // Test function for actual Salesforce URLs from your backend
  const testActualSalesforceUrls = async () => {
    const testUrls = [
      'https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/sfc/p/In000000LPZb/a/In000000CeFR/DpeMR_1T3XkGMYzupQEDPX9h4NJ.vddbE9Um1gcfuNM',
      'https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/sfc/p/In000000LPZb/a/In000000CeFW/LmDo_bS3HAK8bjAfLX1RAaZQ621nCAH686MEP1.2A6A'
    ];
    
    console.log('Testing actual Salesforce URLs from backend...');
    
    try {
      const accessToken = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
      
      for (let i = 0; i < testUrls.length; i++) {
        const testUrl = testUrls[i];
        console.log(`Testing Salesforce URL ${i + 1}:`, testUrl);
        
        // Try the alternative Salesforce approach first
        let imageDataUrl = await fetchSalesforceImageData(testUrl, accessToken || undefined);
        
        if (!imageDataUrl) {
          // Fallback to original approach
          imageDataUrl = await fetchImageData(testUrl, accessToken || undefined);
        }
        
        if (imageDataUrl) {
          console.log(`Successfully extracted Salesforce image ${i + 1}!`);
          console.log('Data URL length:', imageDataUrl.length);
          
          // Validate the base64 data
          const base64Data = imageDataUrl.split(',')[1];
          const isValid = validateBase64Data(base64Data);
          console.log(`Base64 validation for image ${i + 1}:`, isValid);
          
          if (isValid) {
            setWebViewUrls(prev => ({
              ...prev,
              [`test_salesforce_${i + 1}`]: imageDataUrl
            }));
          } else {
            console.log(`Invalid base64 data for image ${i + 1}, not setting URL`);
          }
        } else {
          console.log(`Failed to extract Salesforce image ${i + 1}`);
        }
      }
    } catch (error) {
      console.error('Error testing actual Salesforce URLs:', error);
    }
  };

  // Test function to try original Salesforce URLs directly
  const testSalesforceOriginalUrls = async () => {
    const testUrls = [
      'https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/sfc/p/In000000LPZb/a/In000000CeFR/DpeMR_1T3XkGMYzupQEDPX9h4NJ.vddbE9Um1gcfuNM',
      'https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/sfc/p/In000000LPZb/a/In000000CeFW/LmDo_bS3HAK8bjAfLX1RAaZQ621nCAH686MEP1.2A6A'
    ];
    
    console.log('Testing original Salesforce URLs directly...');
    
    try {
      const accessToken = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
      
      for (let i = 0; i < testUrls.length; i++) {
        const testUrl = testUrls[i];
        console.log(`Testing original Salesforce URL ${i + 1}:`, testUrl);
        
        // Add access token to URL for direct access
        const urlWithToken = accessToken ? `${testUrl}?access_token=${accessToken}` : testUrl;
        
        setWebViewUrls(prev => ({
          ...prev,
          [`test_salesforce_original_${i + 1}`]: urlWithToken
        }));
      }
    } catch (error) {
      console.error('Error testing original Salesforce URLs:', error);
    }
  };

  // Combined test function for both Google Drive and Salesforce
  const testImageExtraction = async () => {
    console.log('Testing both Google Drive and Salesforce image extraction...');
    
    // Test Google Drive
    await testGoogleDriveImageExtraction();
    
    // Test Salesforce (if you have a Salesforce URL)
    // await testSalesforceImageExtraction();
  };

  // Function to fetch image as WebView URL
  const fetchImageAsWebView = async (imageUrl: string, imageKey: string) => {
    if (webViewUrls[imageKey]) return; // Already loaded

    console.log('Creating WebView for image:', imageUrl, 'Key:', imageKey);
    
    // Get access token from AsyncStorage
    const accessToken = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
    console.log('Using access token:', accessToken ? 'Token exists' : 'No token');

    setLoadingImages(prev => ({ ...prev, [imageKey]: true }));

    try {
      // Check if it's a Google Drive URL
      if (imageUrl.includes('drive.google.com')) {
        console.log('Detected Google Drive URL, fetching image data...');
        const imageDataUrl = await fetchImageData(imageUrl);
        
        if (imageDataUrl) {
          setWebViewUrls(prev => ({
            ...prev,
            [imageKey]: imageDataUrl
          }));
          console.log('Successfully set Google Drive image data for:', imageKey);
          return;
        }
      }

      // Check if it's a Salesforce URL (contains salesforce.com or force.com)
      if (imageUrl.includes('salesforce.com') || imageUrl.includes('force.com') || imageUrl.includes('lightning.force.com')) {
        console.log('Detected Salesforce URL, fetching image data with token...');
        const imageDataUrl = await fetchImageData(imageUrl, accessToken || undefined);
        
        if (imageDataUrl) {
          setWebViewUrls(prev => ({
            ...prev,
            [imageKey]: imageDataUrl
          }));
          console.log('Successfully set Salesforce image data for:', imageKey);
          return;
        }
      }

      // Create a WebView URL that includes the access token
      const webViewUrl = accessToken 
        ? `${imageUrl}?access_token=${accessToken}`
        : imageUrl;

      setWebViewUrls(prev => ({
        ...prev,
        [imageKey]: webViewUrl
      }));

      console.log('Successfully set WebView URL for:', imageKey);

    } catch (err) {
      console.error('Failed to create WebView URL:', imageUrl, err);
      
      // Use placeholder image as fallback
      setWebViewUrls(prev => ({
        ...prev,
        [imageKey]: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xMDAgNjBDMTE2LjU2OSA2MCAxMzAgNzMuNDMxIDEzMCA5MEMxMzAgMTA2LjU2OSAxMTYuNTY5IDEyMCAxMDAgMTIwQzgzLjQzMSAxMjAgNzAgMTA2LjU2OSA3MCA5MEM3MCA3My40MzEgODMuNDMxIDYwIDEwMCA2MFoiIGZpbGw9IiNDQ0NDQ0MiLz4KPHBhdGggZD0iTTEwMCAxNDBDMTA1LjUyMyAxNDAgMTEwIDEzNS41MjMgMTEwIDEzMEMxMTAgMTI0LjQ3NyAxMDUuNTIzIDEyMCAxMDAgMTIwQzk0LjQ3NyAxMjAgOTAgMTI0LjQ3NyA5MCAxMzBDOTAgMTM1LjUyMyA5NC40NzcgMTQwIDEwMCAxNDBaIiBmaWxsPSIjQ0NDQ0NDIiLz4KPHRleHQgeD0iMTAwIiB5PSIxODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OTk5OTkiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCI+SW1hZ2Ugbm90IGF2YWlsYWJsZTwvdGV4dD4KPC9zdmc+Cg=='
      }));
    } finally {
      setLoadingImages(prev => ({ ...prev, [imageKey]: false }));
    }
  };

  // Function to fetch all images for a month
  const fetchMonthImages = (month: any) => {
    console.log('Fetching images for month:', month?.month);
    if (month?.media?.images) {
      console.log('Found images:', month.media.images.length);
      month.media.images.forEach((img: any, index: number) => {
        const imageKey = `${month.month}_image_${index}`;
        console.log('Processing image:', img.thumbnail_url);
        fetchImageAsWebView(img.thumbnail_url, imageKey);
      });
    } else {
      console.log('No images found for month:', month?.month);
    }
  };

  const handleVideoPress = (videos: any[], index: number) => {
    console.log('videos the Consoles --->', videos, index);
    setVideoList(videos);
    setCurrentVideoIndex(index);
    setVideoViewerVisible(true);
  };

  const toggleDropdown = (month: string) => {
    setSelected(prevSelected => {
      const newSelected = prevSelected === month ? null : month;
      
      // Fetch images when dropdown opens (when selecting a new month)
      if (newSelected && newSelected !== prevSelected) {
        const monthData = params?.updates?.find((m: any) => m.month === newSelected);
        if (monthData) {
          fetchMonthImages(monthData);
        }
      }
      
      return newSelected;
    });
  };

  const handleImagePress = (imageuris: any) => {
    setModalImage(imageuris);
    setModalVisible(true);
  };

  // Function to validate base64 data
  const validateBase64Data = (base64Data: string): boolean => {
    try {
      // Check if it's valid base64
      if (!base64Data || base64Data.length === 0) {
        console.log('Base64 data is empty');
        return false;
      }
      
      // Check if it contains only valid base64 characters
      const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
      if (!base64Regex.test(base64Data)) {
        console.log('Base64 data contains invalid characters');
        return false;
      }
      
      // Try to decode a small portion to test
      const testData = base64Data.substring(0, 100);
      const decoded = Buffer.from(testData, 'base64');
      console.log('Base64 validation passed, decoded length:', decoded.length);
      return true;
    } catch (error) {
      console.log('Base64 validation failed:', error);
      return false;
    }
  };

  // Function to create a test image component to validate data URLs
  const createTestImageComponent = (dataUrl: string, imageKey: string) => {
    return (
      <View style={styles.testImageContainer}>
        <BaseTextBold style={styles.testImageTitle}>Test Image ({imageKey}):</BaseTextBold>
        <Image 
          source={{ uri: dataUrl }}
          style={styles.testImage}
          resizeMode="contain"
          onError={(error) => {
            console.error(`${imageKey} failed to load:`, error);
            console.error('Data URL length:', dataUrl.length);
            console.error('Data URL starts with:', dataUrl.substring(0, 100));
          }}
          onLoad={() => {
            console.log(`${imageKey} loaded successfully!`);
          }}
        />
      </View>
    );
  };

  // Render image with WebView support and fallback
  const renderImage = (img: any, imgIndex: number, month: any) => {
    const imageKey = `${month.month}_image_${imgIndex}`;
    const webViewUrl = webViewUrls[imageKey];
    const isLoading = loadingImages[imageKey];

    console.log('Rendering image:', imageKey, 'WebView URL:', !!webViewUrl, 'Loading:', isLoading);

    if (isLoading) {
      return (
        <View style={[styles.thumbnail, styles.loadingContainer]}>
          <ActivityIndicator size="small" color={GlobalStyles.colors.Dark_Blue} />
        </View>
      );
    }

    // Check if it's a data URL (extracted image data from Google Drive or Salesforce)
    if (webViewUrl && webViewUrl.startsWith('data:')) {
      return (
        <SmartImage 
          source={webViewUrl}
          style={styles.thumbnail}
          onError={(error) => {
            console.error('Extracted image failed to load:', img.thumbnail_url, error);
          }}
          onLoad={() => {
            console.log('Extracted image loaded successfully:', imageKey);
          }}
        />
      );
    }

    // If we have a WebView URL (Salesforce URL), use WebView component
    if (webViewUrl && !webViewUrl.startsWith('data:')) {
      return (
        <WebView
          source={{ uri: webViewUrl }}
          style={styles.thumbnail}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={[styles.thumbnail, styles.loadingContainer]}>
              <ActivityIndicator size="small" color={GlobalStyles.colors.Dark_Blue} />
            </View>
          )}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.error('WebView error:', nativeEvent);
            // If WebView fails, try original URL
            console.log('Trying original URL as fallback');
            setWebViewUrls(prev => {
              const newState = { ...prev };
              delete newState[imageKey];
              return newState;
            });
          }}
          onHttpError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.error('WebView HTTP error:', nativeEvent);
            // If WebView fails, try original URL
            console.log('Trying original URL as fallback');
            setWebViewUrls(prev => {
              const newState = { ...prev };
              delete newState[imageKey];
              return newState;
            });
          }}
        />
      );
    }

    // Fallback to original URL
    return (
      <SmartImage 
        source={img.thumbnail_url}
        style={styles.thumbnail}
        onError={(error) => {
          console.error('Image failed to load:', img.thumbnail_url, error);
        }}
        onLoad={() => {
          console.log('Image loaded successfully:', img.thumbnail_url);
        }}
      />
    );
  };

  return (
    <View style={{flex: 1, backgroundColor: '#F5F5F5'}}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{paddingBottom: 100}}>
        <BaseTextBold style={styles.title}>{params?.name}</BaseTextBold>
        <BaseText
          style={
            styles.subTitle
          }>{`Unit Number: ${params?.unit_details?.Unit}, ${params?.unit_details?.Towers}`}</BaseText>

        {params?.updates.length>0 ?
          params?.updates.map((month: any, index: number) => (
            <View key={index} style={styles.cardWrapper}>
              <TouchableOpacity
                style={[
                  styles.dropdownHeader,
                  selected === month?.month && styles.dropdownHeaderActive,
                ]}
                onPress={() => toggleDropdown(month?.month)}>
                <BaseText
                  style={[
                    styles.dropdownText,
                    selected === month?.month && styles.dropdownTextActive,
                  ]}>
                  {month?.month}
                </BaseText>

                <View style={{marginLeft: 'auto'}}>
                  {selected === month?.month ? (
                    <Imagepath.DOWN_ARROW_WHITE_SVG width={20} height={20} />
                  ) : (
                    <Imagepath.DOWN_ARROW_SVG width={20} height={20} />
                  )}
                </View>
              </TouchableOpacity>
              
              {selected === month?.month && (
                <View style={styles.dropdownContent}>
                  <BaseTextBold style={styles.sectionTitle}>
                    Images
                  </BaseTextBold>
                  <View style={styles.imageRow}>
                    {month?.media?.images
                      ?.slice(0, 2)
                      .map((img: any, imgIndex: number) => {
                        const remainingCount = month.media.images.length - 2;

                        return (
                          <TouchableOpacity
                            key={imgIndex}
                            onPress={() => handleImagePress(month.media.images)}
                            style={styles.imageWrapper}>
                            {renderImage(img, imgIndex, month)}

                            {/* Show overlay on the second image if more images remain */}
                            {imgIndex === 1 && remainingCount > 0 && (
                              <View style={styles.overlay}>
                                <Text
                                  style={
                                    styles.overlayText
                                  }>{`${remainingCount}+`}</Text>
                              </View>
                            )}
                          </TouchableOpacity>
                        );
                      })}
                  </View>

                  <BaseTextBold style={[styles.sectionTitle, {marginTop: 16}] as any}>
                    Videos
                  </BaseTextBold>
                  <View style={styles.imageRow}>
                    {month?.media?.videos
                      ?.slice(0, 2)
                      .map((video: any, videoIndex: number) => {
                        const remainingCount = month.media.videos.length - 2;
                        return (
                          <TouchableOpacity
                            key={videoIndex}
                            onPress={() =>
                              handleVideoPress(month.media.videos, videoIndex)
                            }
                            style={styles.imageWrapper}>
                            <Image
                              source={{uri: video.thumbnail_url}}
                              style={styles.thumbnail}
                            />
                            {videoIndex === 1 && remainingCount > 0 && (
                              <View style={styles.overlay}>
                                <BaseTextBold
                                  style={
                                    styles.overlayText
                                  }>{`${remainingCount}+`}</BaseTextBold>
                                <Imagepath.VIDEO_ICON style={{}} />
                              </View>
                            )}
                          </TouchableOpacity>
                        );
                      })}
                  </View>
                </View>
              )}
            </View>
          ))
        :
          <EmptyList
          title="No Updates Available Yet"
          description="We'll share monthly progress updates, photos, and videos once construction begins."
          SvgIcon={Imagepath.UPCOMIMNG_PROJECT_EMPTY_SCREEN}
        />
        }
      </ScrollView>

      {/* Fullscreen Modal with Close Icon */}
      <ImageSliderModal
        visible={modalVisible}
        images={ModalImage}
        startIndex={currentIndex}
        onClose={() => setModalVisible(false)}
      />
      <Modal
        visible={videoViewerVisible}
        transparent={true}
        onRequestClose={() => setVideoViewerVisible(false)}>
        <View style={styles.modalContainer}>
          <FlatList
            data={videoList}
            horizontal
            pagingEnabled
            initialScrollIndex={currentVideoIndex}
            getItemLayout={(data, index) => ({
              length: Dimensions.get('window').width,
              offset: Dimensions.get('window').width * index,
              index,
            })}
            renderItem={({item}) => (
              <View style={styles.videoSlide}>
                <Video
                  source={{ uri: 'https://www.w3schools.com/html/mov_bbb.mp4' }}
                  style={styles.video}
                  controls
                  resizeMode="contain"
                />
              </View>
            )}
            keyExtractor={(item, index) => `video-${index}`}
          />
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setVideoViewerVisible(false)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    marginTop: 80,
    fontSize: RFValue(22),
    paddingBottom: 10,
    marginLeft: 20,
  },
  subTitle: {
    fontSize: RFValue(14),
    paddingBottom: 30,
    marginLeft: 20,
  },
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  dropdownText: {fontSize: RFValue(14), color: GlobalStyles.colors.Black},
  dropdownTextActive: {color: GlobalStyles.colors.White},
  dropdownHeader: {
    backgroundColor: GlobalStyles.colors.White,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownHeaderActive: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
  },
  dropdownContent: {
    backgroundColor: GlobalStyles.colors.White,
    padding: 16,
    marginTop: 8,
    borderRadius: 8,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: RFValue(14),
    marginBottom: 8,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalInner: {
    width: '90%',
    height: '80%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnail: {
    width: '100%',
    height: 100,
    borderRadius: 4,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },

  overlayText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(16),
  
  },
  imageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },

  imageWrapper: {
    position: 'relative',
    width: '48%',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoSlide: {
    width: Dimensions.get('window').width,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: 300,
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 10,
  },
  closeButtonText: {
    color: GlobalStyles.colors.White,
    fontWeight: 'bold',
  },
  testButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    padding: 12,
    margin: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  testButtonText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
    fontWeight: 'bold',
  },
  testImageContainer: {
    margin: 16,
    padding: 16,
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 8,
    elevation: 2,
  },
  testImageTitle: {
    fontSize: RFValue(14),
    marginBottom: 8,
    color: GlobalStyles.colors.Black,
  },
  testImage: {
    width: '100%',
    height: 200,
    borderRadius: 4,
  },
  testButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  salesforceButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    marginLeft: 8,
  },
  salesforceOriginalButton: {
    backgroundColor: '#28a745',
    marginLeft: 8,
  },
});

export default ProjectUpdates;
