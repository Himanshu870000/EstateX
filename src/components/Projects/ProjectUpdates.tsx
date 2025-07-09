import React, {useState} from 'react';
import type {JSX} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Text,
  Image,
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

const months = [
  'June 2024 Updates',
  'May 2024 Updates',
  'April 2024 Updates',
  'March 2024 Updates',
];

const ProjectUpdates = ({route}: any) => {
  const {params} = route;

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selected, setSelected] = useState<string | null>('June 2024 Updates');

  const [modalVisible, setModalVisible] = useState(false);
  const [ModalImage, setModalImage] = useState<any | null>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const toggleDropdown = (month: string) => {
    setSelected(prev => (prev === month ? null : month));
  };

  const handleImagePress = (imageuris: any) => {
    setModalImage(imageuris);
    setModalVisible(true);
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

        {params?.updates &&
          params?.updates.map((month, index) => (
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
                            <Image
                              source={{uri: img.thumbnail_url}}
                              style={styles.thumbnail}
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
                      })}
                  </View>

                  <BaseTextBold style={[styles.sectionTitle, {marginTop: 16}]}>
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
                            // onPress={() => handleImagePress(video.thumbnail_url)}
                            style={styles.imageWrapper}>
                            <Image
                              source={{uri: video.thumbnail_url}}
                              style={styles.thumbnail}
                            />
                            {/* <Imagepath.VIDEO_ICON /> */}
                            {videoIndex === 1 && remainingCount > 0 && (
                              <View style={styles.overlay}>
                                <Text
                                  style={
                                    styles.overlayText
                                  }>{`${remainingCount}+`}</Text>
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
          ))}
      </ScrollView>

      {/* Fullscreen Modal with Close Icon */}
      <ImageSliderModal
        visible={modalVisible}
        images={ModalImage}
        startIndex={currentIndex}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

export default ProjectUpdates;

const styles = StyleSheet.create({
  title: {
    marginTop: 80,
    fontSize: 24,
    paddingBottom: 10,
    marginLeft: 20,
  },
  subTitle: {
    fontSize: 16,
    paddingBottom: 30,
    marginLeft: 20,
  },
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  dropdownText:{fontSize:16,color:"black"},
  dropdownTextActive:{color:"#fff"},
  dropdownHeader: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownHeaderActive: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
  },
  dropdownBaseText: {
    fontSize: 16,
    color: 'black',
  },
  dropdownBaseTextActive: {
    color: 'white',
  },
  dropdownContent: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 8,
    borderRadius: 8,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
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
  closeButton: {
    position: 'absolute',
    top: 110,
    right: 10,
    zIndex: 2,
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
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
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

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#d3d3d3',
    marginHorizontal: 3,
  },
  dotActive: {
    width: 16, // 👈 Wider width for active dot
    height: 8,
    borderRadius: 4, // Keep the pill shape
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    marginHorizontal: 4,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
});
