import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {SafeAreaView} from 'react-native-safe-area-context';
import Imagepath from '../../Utils/imagepath';
import Card from '../../ReusableComponents/Card';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../../screens/SplashScreen';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {
  getProjects,
  getProjectUpdates,
} from '../../redux/Slices/authSlice/thunk';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';

const data = [
  {
    image: <Imagepath.BUILDING_1_SVG />,
    title: 'Ramky One Odyssey',
    content: 'Ramky One Odyssey is an exclusive edifice of 36 floors de...',
  },
  {
    image: <Imagepath.BUILDING_2_SVG />,
    title: 'Ramky One Orion',
    content: 'Ramky One Orion is a combination of next-gen design,...',
  },
];

const ProjectList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const projects = useSelector((state: any) => state.user.projects);
  const loading = useSelector((state: any) => state.user.loading);

  useEffect(() => {
    // if (!projects) {
    dispatch(getProjects());
    // }
  }, []);

  const geProject_Updates = (projectName: string) => {
    dispatch(getProjectUpdates({projectName}))
      .unwrap()
      .then((response: any) => {
        console.log('response---->', response);
        navigation.navigate('ProjectUpdates', response?.project);
      })
      .catch((error: any) => {
        console.error('Error fetching user info:', error);
      });
  };

  function renderShimmer() {
    <View>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={{
            marginHorizontal: 20,
            marginBottom: 16,
            height: 200,
            borderRadius: 8,
            width: '90%',
          }}
          shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
        />
      ))}
    </View>;
  }
  return (
    <View>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{paddingBottom: 120}}
        showsVerticalScrollIndicator={false}>
        <BaseTextBold style={styles.heading}>Construction Updates</BaseTextBold>
        <View style={styles.upcomingCard}>
          <View style={styles.imageContainer}>
            <Image
              source={{uri: projects?.upcoming_projects[0]?.banner_image_url}}
              style={styles.image}
            />
            <BaseTextBold
              style={{
                position: 'absolute',
                top: 100,
                left: 20,
                color: GlobalStyles.colors.White,
                fontSize: RFValue(14),
              }}>
              {'Upcoming Projects'}
            </BaseTextBold>
            <LinearGradient
              colors={['#02468F', '#260CCB', '#0063CD']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.diagonalCut}></LinearGradient>
            <TouchableOpacity
              style={styles.viewButton}
              onPress={() => navigation.navigate('UpcomingProjects')}>
              <BaseTextBold style={styles.viewButtonBaseText}>
                View Projects
              </BaseTextBold>
            </TouchableOpacity>
          </View>
        </View>

        {loading
          ? renderShimmer()
          : // <BaseText>Loading...</BaseText>
            projects?.projects?.map((item: any, index: number) => (
              <Card key={index}>
                <TouchableOpacity
                  onPress={() => geProject_Updates(item.name)}
                  style={{}}>
                  <Image
                    source={{uri: item?.image_url}}
                    style={{height: 125, width: '100%', borderRadius: 12}}
                  />
                  {/* { <Imagepath.BUILDING_2_SVG />} */}
                  <BaseTextBold style={styles.title}>{item?.name}</BaseTextBold>
                  <BaseText
                    style={styles.content}
                    numberOfLines={2}
                    ellipsizeMode="tail">
                    {item?.description}
                  </BaseText>

                  <View style={styles.arrowContainer}>
                    <TouchableOpacity>
                      <Imagepath.RIGHT_ARROW_CIRCLE_SVG
                        width={25}
                        height={25}
                      />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </Card>
            ))}
      </ScrollView>
    </View>
  );
};

export default ProjectList;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
  },
  heading: {
    marginTop: 30,
    fontSize: RFValue(20),
    marginBottom: 20,
  },
  upcomingCard: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 30,
    height: 140,
    position: 'relative',
  },
  viewButton: {
    position: 'absolute',
    right: 25,
    top: 50,
    backgroundColor: 'transparent',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.White,
    marginLeft: 60,
    zIndex: 1000,
  },
  viewButtonBaseText: {
    color: GlobalStyles.colors.White,
  },
  title: {
    fontSize: RFValue(16),
    marginTop: 8,
  },
  content: {
    fontSize: RFValue(14),
    marginTop: 4,
  },
  arrowContainer: {
    alignSelf: 'flex-end',
    marginTop: -40,
    left: 10,
  },
  imageContainer: {
    width: '100%',
    height: 200,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  diagonalCut: {
    position: 'absolute',
    top: -150,
    left: '50%',
    width: 300,
    height: 300,
    backgroundColor: GlobalStyles.colors.White,
    transform: [{rotate: '45deg'}],
  },
});
