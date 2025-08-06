import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
  Image,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {heightPercentageToDP as hp, widthPercentageToDP as wp} from 'react-native-responsive-screen';
import EmptyList from '../../ReusableComponents/EmptyList';
import SmartImage from '../Common/SmartImage';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../../screens/SplashScreen';
import {getProjectUpdates} from '../../redux/Slices/authSlice/thunk';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {WebView} from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {convertGoogleDriveToDirectUrl} from '../../Utils/googleDriveUtils';
import {SFDC_AUTH_TOKEN} from '../../constants/async_constants';

const ProjectUpdates = ({route}: any) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const projectUpdates = useSelector((state: any) => state.user.projectUpdates);
  const loading = useSelector((state: any) => state.user.loading);
  const [expandedMonths, setExpandedMonths] = useState<string[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImages, setSelectedImages] = useState<any[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (route.params?.projectId) {
      dispatch(getProjectUpdates(route.params.projectId));
    }
  }, [route.params?.projectId]);

  // Helper function to get Google Drive direct URL
  const getGoogleDriveDirectUrl = (url: string): string => {
    if (url.includes('drive.google.com')) {
    // Extract file ID from Google Drive URL
    const fileIdMatch = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
    if (fileIdMatch) {
        return `https://drive.google.com/uc?export=download&id=${fileIdMatch[1]}`;
      }
    }
    return url;
  };

  // Helper function to get Salesforce direct URL
  const getSalesforceDirectUrl = (url: string): string => {
    if (url.includes('salesforce.com') || url.includes('force.com')) {
      const separator = url.includes('?') ? '&' : '?';
      return `${url}${separator}download=1&inline=0`;
    }
    return url;
  };

  // Function to fetch image data using fetch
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

      // Use fetch to get the image data
      const response = await fetch(directUrl, {
        method: 'GET',
        headers: headers,
      });

      if (response.ok) {
        const blob = await response.blob();
        
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64Data = reader.result as string;
            const dataUrl = base64Data.split(',')[1]; // Remove data:image/...;base64, prefix
            
            // Determine content type
            let contentType = 'image/jpeg';
          if (imageUrl.includes('.png')) {
              contentType = 'image/png';
          } else if (imageUrl.includes('.gif')) {
              contentType = 'image/gif';
            } else if (imageUrl.includes('.webp')) {
              contentType = 'image/webp';
            }
            
            const finalDataUrl = `data:${contentType};base64,${dataUrl}`;
            console.log('Successfully fetched image data, size:', dataUrl.length);
            console.log('Content type:', contentType);
            resolve(finalDataUrl);
          };
          reader.readAsDataURL(blob);
        });
      } else {
        console.error('Failed to fetch image, status:', response.status);
        return null;
      }
    } catch (error) {
      console.error('Error fetching image data:', error);
      return null;
    }
  };

  const handleVideoPress = (videos: any[], index: number) => {
    console.log('videos the Consoles --->', videos, index);
    setSelectedVideo(videos[index]);
    setVideoModalVisible(true);
  };

  const toggleDropdown = (month: string) => {
    setExpandedMonths(prev => {
      const newExpanded = prev.includes(month) 
        ? prev.filter(m => m !== month)
        : [...prev, month];
      return newExpanded;
    });
  };

  const handleImagePress = (imageuris: any) => {
    setSelectedImages(imageuris);
    setCurrentImageIndex(0);
    setImageModalVisible(true);
  };

  const renderImage = (img: any, imgIndex: number, month: any) => {
    const imageUrl = img.thumbnail_url || img.image_url;

    if (!imageUrl) {
      return (
        <View style={[styles.thumbnail, styles.placeholderContainer]}>
          <BaseText style={styles.placeholderText}>No Image</BaseText>
        </View>
      );
    }

      return (
      <TouchableOpacity
        onPress={() => handleImagePress([img])}
        style={styles.thumbnailContainer}>
        <SmartImage 
          source={imageUrl}
          style={styles.thumbnail}
          showLoader={true}
          useDataUrl={false}
          onLoad={() => console.log('Project update image loaded successfully:', imageUrl)}
          onError={(error) => console.error('Project update image failed to load:', imageUrl, error)}
        />
      </TouchableOpacity>
    );
  };

  const renderMonth = ({item: month}: {item: any}) => {
    const isExpanded = expandedMonths.includes(month.month);

  return (
      <Card style={styles.monthCard}>
              <TouchableOpacity
          style={styles.monthHeader}
          onPress={() => toggleDropdown(month.month)}>
          <BaseTextBold style={styles.monthTitle}>{month.month}</BaseTextBold>
          <Text style={styles.expandIcon}>{isExpanded ? '▼' : '▶'}</Text>
        </TouchableOpacity>
        
        {isExpanded && (
          <View style={styles.monthContent}>
            {month.media?.images && month.media.images.length > 0 && (
              <View style={styles.imagesSection}>
                <BaseTextBold style={styles.sectionTitle}>Images</BaseTextBold>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {month.media.images.map((img: any, index: number) => 
                    renderImage(img, index, month)
                  )}
                </ScrollView>
                              </View>
                            )}
            
            {month.media?.videos && month.media.videos.length > 0 && (
              <View style={styles.videosSection}>
                <BaseTextBold style={styles.sectionTitle}>Videos</BaseTextBold>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {month.media.videos.map((video: any, index: number) => (
                          <TouchableOpacity
                      key={index}
                      style={styles.videoThumbnail}
                      onPress={() => handleVideoPress(month.media.videos, index)}>
                      <SmartImage
                        source={video.thumbnail_url || video.video_url}
                        style={styles.videoThumbnailImage}
                        showLoader={true}
                        useDataUrl={false}
                      />
                      <View style={styles.playButton}>
                        <Text style={styles.playIcon}>▶</Text>
                              </View>
                          </TouchableOpacity>
                  ))}
                </ScrollView>
                </View>
              )}
            </View>
        )}
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={GlobalStyles.colors.Dark_Blue} />
        <BaseText style={styles.loadingText}>Loading project updates...</BaseText>
      </View>
    );
  }

  if (!projectUpdates || projectUpdates.length === 0) {
    return (
      <View style={styles.emptyContainer}>
          <EmptyList
          title="No Project Updates"
          description="No updates available for this project at the moment."
          SvgIcon={Imagepath.NoEvent}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={projectUpdates}
        renderItem={renderMonth}
        keyExtractor={(item) => item.month}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

export default ProjectUpdates;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  loadingText: {
    marginTop: 16,
    fontSize: RFValue(16),
    color: GlobalStyles.colors.Dark_Blue,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  listContainer: {
    padding: 16,
  },
  monthCard: {
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  monthTitle: {
    fontSize: RFValue(18),
    color: GlobalStyles.colors.Dark_Blue,
  },
  expandIcon: {
    fontSize: RFValue(16),
    color: GlobalStyles.colors.Dark_Blue,
  },
  monthContent: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: RFValue(16),
    color: GlobalStyles.colors.Dark_Blue,
    marginBottom: 12,
  },
  imagesSection: {
    marginBottom: 16,
  },
  videosSection: {
    marginBottom: 16,
  },
  thumbnailContainer: {
    marginRight: 12,
  },
  thumbnail: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  placeholderContainer: {
    backgroundColor: GlobalStyles.colors.Light_Grey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Dark_Blue,
  },
  videoThumbnail: {
    marginRight: 12,
    position: 'relative',
  },
  videoThumbnailImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{translateX: -20}, {translateY: -20}],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    color: 'white',
    fontSize: RFValue(16),
  },
});
