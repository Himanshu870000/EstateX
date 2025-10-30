import React, {useContext, useState, useEffect} from 'react';
import type {JSX} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Text,
  Dimensions,
  FlatList,
  Platform,
} from 'react-native';
import {WebView} from 'react-native-webview';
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
import {RFValue} from 'react-native-responsive-fontsize';
import EmptyList from '../../ReusableComponents/EmptyList';
import {ThemeContext} from '../../theme/ThemeProvider';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../../screens/SplashScreen';
import {getProjectUpdates} from '../../redux/Slices/authSlice/thunk';
import SmartImage from '../Common/SmartImage';
import {
  convertGoogleDriveToDirectUrl,
  convertGoogleDriveToVideoUrl,
  getGoogleDriveVideoUrls,
  isGoogleDriveUrl,
  extractGoogleDriveFileId,
} from '../../Utils/googleDriveUtils';

// Custom Video Component using WebView for Google Drive videos
interface GoogleDriveVideoProps {
  videoUrl: string;
  style: any;
  onError?: (error: any) => void;
  onLoad?: () => void;
}

const GoogleDriveVideo = ({videoUrl, style, onLoad}: GoogleDriveVideoProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Convert Google Drive URL to embed format for WebView
  const getWebViewUrl = (url: string) => {
    if (isGoogleDriveUrl(url)) {
      const fileId = extractGoogleDriveFileId(url);
      if (fileId) {
        // Use Google Drive's embed URL format
        return `https://drive.google.com/file/d/${fileId}/preview`;
      }
    }
    return url;
  };

  const webViewUrl = getWebViewUrl(videoUrl);

  const handleWebViewLoad = () => {
    // console.log('GoogleDriveVideo: WebView loaded successfully:', webViewUrl);
    setIsLoading(false);
    setHasError(false);
    if (onLoad) onLoad();
  };

  const handleWebViewError = (error: any) => {
    console.error('GoogleDriveVideo: WebView error:', error);
    setHasError(true);
    setIsLoading(false);
  };

  if (hasError) {
    return (
      <View
        style={[
          style,
          {
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#000',
            padding: 20,
          },
        ]}>
        <Imagepath.VIDEO_ICON width={60} height={60} />
        <BaseText style={{color: '#fff', marginTop: 10, textAlign: 'center'}}>
          Video Unavailable
        </BaseText>
        <BaseText
          style={{
            color: '#ccc',
            marginTop: 5,
            textAlign: 'center',
            fontSize: 12,
          }}>
          Unable to load video in WebView
        </BaseText>
      </View>
    );
  }

  return (
    <View style={style}>
      <WebView
        source={{uri: webViewUrl}}
        style={style}
        onLoad={handleWebViewLoad}
        onError={handleWebViewError}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true}
        allowsFullscreenVideo={true}
      />
      {isLoading && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <BaseText style={{color: '#fff', marginBottom: 10}}>
            Loading video...
          </BaseText>
          <BaseText style={{color: '#ccc', fontSize: 12}}>
            Opening in WebView
          </BaseText>
        </View>
      )}
    </View>
  );
};

const ProjectUpdates = ({route}: any) => {
  const {params} = route || {
    params: {
      updates: [],
    },
  };

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const projectUpdates = useSelector((state: any) => state.user.projectUpdates);
  const loading = useSelector((state: any) => state.user.loading);
  const [selected, setSelected] = useState<string | null>('June 2024 Updates');

  const [modalVisible, setModalVisible] = useState(false);
  const [ModalImage, setModalImage] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [videoViewerVisible, setVideoViewerVisible] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [videoList, setVideoList] = useState<any[]>([]);

  const handleVideoPress = (videos: any[], index: number) => {
    // console.log('videos the Consoles --->', videos, index);
    setVideoList(videos);
    setCurrentVideoIndex(index);
    setVideoViewerVisible(true);
  };

  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const toggleDropdown = (month: string) => {
    setSelected(prev => (prev === month ? null : month));
  };

  const handleImagePress = (imageuris: any) => {
    setModalImage(imageuris);
    setModalVisible(true);
  };

  // Extract the updates array from the nested structure
  const updates =
    projectUpdates?.project?.updates ||
    projectUpdates?.updates ||
    projectUpdates?.payload?.updates ||
    [];

  // Debug logging
  // console.log('ProjectUpdates: projectUpdates:', projectUpdates);
  // console.log(
  //   'ProjectUpdates: projectUpdates.project:',
  //   projectUpdates?.project,
  //   );
  // console.log(
  //   'ProjectUpdates: projectUpdates.project?.updates:',
  //   projectUpdates?.project?.updates,
  //   );
  // console.log(
  //   'ProjectUpdates: projectUpdates.updates:',
  //   projectUpdates?.updates,
  //   );
  // console.log(
  //   'ProjectUpdates: projectUpdates.payload:',
  //   projectUpdates?.payload,
  //   );
  // console.log(
  //   'ProjectUpdates: projectUpdates.payload?.updates:',
  //   projectUpdates?.payload?.updates,
  //   );
  // console.log('ProjectUpdates: extracted updates:', updates);
  // console.log('ProjectUpdates: updates length:', updates?.length);
  // console.log('ProjectUpdates: loading:', loading);
  // console.log('ProjectUpdates: route.params:', params);

  useEffect(() => {
    if (params?.projectId) {
      // console.log(
      //   'ProjectUpdates: Fetching updates for projectId:',
      //   params.projectId,
      //   );
      dispatch(getProjectUpdates({projectName: params.projectId}));
    } else {
      // console.log('ProjectUpdates: No projectId provided in route params');
    }
  }, [params?.projectId, dispatch]);

  const formatMonthYearLabel = (monthValue: string) => {
    if (!monthValue) return 'Updates';
    try {
      const parts = monthValue.split(' ');
      if (
        parts.length === 2 &&
        isNaN(Number(parts[0])) &&
        !isNaN(Number(parts[1]))
      ) {
        return `${monthValue} Updates`;
      }

      const date = new Date(monthValue);
      if (!isNaN(date.getTime())) {
        const formattedMonth = date.toLocaleString('en-US', {
          month: 'long',
          year: 'numeric',
        });
        return `${formattedMonth} Updates`;
      }

      return `${monthValue} Updates`;
    } catch {
      return `${monthValue} Updates`;
    }
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{paddingBottom: 100}}>
        <BaseTextBold style={styles.title}>
          {projectUpdates?.project?.name || params?.name}
        </BaseTextBold>
        {/* {(projectUpdates?.project?.unit_details || params?.unit_details) && (
          <BaseText style={styles.subTitle}>{`Unit Number: ${
            projectUpdates?.project?.unit_details?.Unit ||
            params?.unit_details?.Unit ||
            ' -  '
          }, ${
            projectUpdates?.project?.unit_details?.Towers ||
            params?.unit_details?.Towers ||
            ' - '
          }`}</BaseText>
        )} */}

        {loading ? (
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: 50,
            }}>
            <Text style={{color: colors.text1}}>
              Loading project updates...
            </Text>
          </View>
        ) : updates?.length > 0 ? (
          updates?.map((month: any, index: number) => (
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
                  {formatMonthYearLabel(month?.month)}
                </BaseText>

                <View style={{marginLeft: 'auto'}}>
                  {selected === month?.month ? (
                    <Imagepath.DOWN_ARROW_WHITE_SVG width={20} height={20} />
                  ) : colors.currentTheme == 'light' ? (
                    <Imagepath.DOWN_ARROW_SVG width={20} height={20} />
                  ) : (
                    <Imagepath.DownArrow_D width={20} height={20} />
                  )}
                </View>
              </TouchableOpacity>

              {selected === month?.month && (
                <View style={styles.dropdownContent}>
                  <BaseTextBold style={styles.sectionTitle}>
                    Images
                  </BaseTextBold>
                  <View style={styles.imageRow}>
                    {month?.media?.images && month?.media?.images.length > 0 ? (
                      month?.media?.images
                        ?.slice(0, 2)
                        .map((img: any, imgIndex: number) => {
                          const remainingCount = month.media.images.length - 2;

                          return (
                            <TouchableOpacity
                              key={imgIndex}
                              onPress={() =>
                                handleImagePress(month.media.images)
                              }
                              style={styles.imageWrapper}>
                              <SmartImage
                                source={
                                  img?.thumbnail_url ||
                                  img?.image_url ||
                                  img?.banner_image_url ||
                                  ''
                                }
                                style={styles.thumbnail}
                                showLoader={true}
                                useDataUrl={false}
                                onLoad={() => {
                                  // console.log(
                                  //   'Project update image loaded successfully:',
                                  //   img?.thumbnail_url, 'Project update image loaded -->:', img?.image_url , 'Project update image loaded ==>:', img?.banner_image_url,
                                  //   )
                                }}
                                onError={error =>
                                  console.error(
                                    'Project update image failed to load:',
                                    img?.thumbnail_url || img?.image_url,
                                    error,
                                  )
                                }
                              />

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
                        })
                    ) : (
                      <EmptyList
                        title="No Images Available"
                        description="No images available for this month."
                        SvgIcon={Imagepath.ProjectUpdate}
                      />
                    )}
                  </View>

                  <BaseTextBold style={{...styles.sectionTitle, marginTop: 16}}>
                    Videos
                  </BaseTextBold>

                  <View style={styles.imageRow}>
                    {month?.media?.videos && month?.media?.videos.length > 0 ? (
                      month.media.videos
                        .slice(0, 2)
                        .map((video: any, videoIndex: number) => {
                          const remainingCount = month.media.videos.length - 2;

                          // console.log(`🎬 Video [${videoIndex}] object:`, video);
                          // console.log(`🔹 video.video_thumbnail:`, video?.video_thumbnail);

                          return (
                            <TouchableOpacity
                              key={videoIndex}
                              onPress={() => {
                                // console.log('▶️ handleVideoPress called with:', {
                                //   totalVideos: month.media.videos.length,
                                //   pressedIndex: videoIndex,
                                //   });
                                handleVideoPress(
                                  month.media.videos,
                                  videoIndex,
                                );
                              }}
                              style={styles.imageWrapper}>
                              {/* Always render SmartImage if thumbnail exists */}
                              {video?.video_thumbnail ? (
                                <View style={{position: 'relative'}}>
                                  <SmartImage
                                    source={video.video_thumbnail}
                                    style={styles.thumbnail}
                                    showLoader={true}
                                    useDataUrl={false}
                                    onLoad={() => {
                                      // console.log(
                                      //   '✅ SmartImage loaded successfully:',
                                      //   video.video_thumbnail,
                                      //   )
                                    }}
                                    onError={error =>
                                      console.error(
                                        '❌ SmartImage failed to load:',
                                        video.video_thumbnail,
                                        error,
                                      )
                                    }
                                  />

                                  {/* ▶️ Play Icon Overlay */}
                                  <View style={styles.playIconOverlay}>
                                    <Imagepath.PLAY_ICON
                                      width={40}
                                      height={40}
                                    />
                                  </View>
                                </View>
                              ) : (
                                <View style={styles.videoPlaceholder}>
                                  <Imagepath.VIDEO_ICON
                                    width={40}
                                    height={40}
                                  />
                                  <BaseText style={styles.videoPlaceholderText}>
                                    Video
                                  </BaseText>
                                </View>
                              )}

                              {/* Overlay for remaining videos */}
                              {videoIndex === 1 && remainingCount > 0 && (
                                <View style={styles.overlay}>
                                  <BaseTextBold style={styles.overlayText}>
                                    {`${remainingCount}+`}
                                  </BaseTextBold>
                                  <Imagepath.VIDEO_ICON />
                                </View>
                              )}
                            </TouchableOpacity>
                          );
                        })
                    ) : (
                      <>
                        {console.log(
                          '🚫 No videos available for this month:',
                          month?.media,
                        )}
                        <EmptyList
                          title="No Videos Available"
                          description="No videos available for this month."
                          SvgIcon={Imagepath.ProjectUpdate}
                        />
                      </>
                    )}
                  </View>
                </View>
              )}
            </View>
          ))
        ) : (
          <EmptyList
            title="No Updates Available Yet"
            description="We'll share monthly progress updates, photos, and videos once construction begins."
            SvgIcon={Imagepath.ProjectUpdate}
          />
        )}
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
            renderItem={({item, index}) => {
              const videoUrl =
                item?.video_url || 'https://www.w3schools.com/html/mov_bbb.mp4';

              return (
                <View style={styles.videoSlide}>
                  <GoogleDriveVideo
                    key={`video-${index}-${videoUrl}`}
                    videoUrl={videoUrl}
                    style={styles.video}
                    onError={error =>
                      console.error('Video playback error:', error)
                    }
                    onLoad={() => {
                      // console.log('Video loaded successfully:', videoUrl)
                    }}
                  />
                </View>
              );
            }}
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

export default ProjectUpdates;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    title: {
      marginTop: '10%',
      fontSize: RFValue(22),
      marginLeft: 20,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    subTitle: {
      fontSize: RFValue(14),
      paddingBottom: 30,
      marginLeft: 20,
      color: colors.text2,
    },
    cardWrapper: {
      marginHorizontal: 16,
      marginBottom: 12,
    },
    dropdownText: {fontSize: RFValue(14), color: colors.text1},
    dropdownTextActive: {color: GlobalStyles.colors.White},
    dropdownHeader: {
      backgroundColor: colors.bgcard,
      borderWidth: 1,
      borderColor: colors.BorderColor,
      padding: 16,
      borderRadius: 8,
      elevation: 2,
      flexDirection: 'row',
      alignItems: 'center',
    },
    dropdownHeaderActive: {
      backgroundColor: colors.Sky_Blue,
    },
    dropdownContent: {
      backgroundColor: colors.bgcard,
      borderWidth: 1,
      borderColor: colors.BorderColor,
      padding: 16,
      marginTop: 8,
      borderRadius: 8,
      elevation: 1,
    },
    sectionTitle: {
      fontSize: RFValue(14),
      marginBottom: 8,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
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
    playIconOverlay: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: [{translateX: -20}, {translateY: -20}], // centers the icon
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2,
      opacity: 0.9, // slight transparency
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
    videoPlaceholder: {
      width: '100%',
      height: 100,
      backgroundColor: colors.bgcard,
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.BorderColor,
    },
    videoPlaceholderText: {
      color: colors.text2,
      fontSize: RFValue(12),
      marginTop: 4,
    },
  });
