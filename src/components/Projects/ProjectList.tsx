import React, {useContext, useEffect, useState, useCallback} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Platform,
  RefreshControl,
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
import SmartImage from '../Common/SmartImage';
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
import EmptyList from '../../ReusableComponents/EmptyList';
import { ThemeContext } from '../../theme/ThemeProvider';


const ProjectList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const projects = useSelector((state: any) => state.user.projects);
  const loading = useSelector((state: any) => state.user.loading);
  const {userInfo} = useSelector((state: any) => state?.user);
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(getProjects({userEmail:userInfo?.customerData?.matchedUser?.Email}));
    if (!projects) {
    }
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    dispatch(getProjects({userEmail:userInfo?.customerData?.matchedUser?.Email}))
      .unwrap()
      .then(() => {
        setRefreshing(false);
      })
      .catch(() => {
        setRefreshing(false);
      });
  }, [dispatch, userInfo]);

  const geProject_Updates = (projectName: string) => {
    dispatch(getProjectUpdates({projectName}))
      .unwrap()
      .then((response: any) => {
        // console.log('response---->', response);
        navigation.navigate('ProjectUpdates', {projectId: projectName});
      })
      .catch((error: any) => {
        console.error('Error fetching user info:', error);
      });
  };

  const RenderShimmer = () => {
    return (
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
      </View>
    );
  };
  const renderProjectItem = ({item}: {item: any}) => (
    <Card style={styles.card}>
      <TouchableOpacity
        onPress={() => geProject_Updates(item.name)}
        activeOpacity={0.9}>
        {/* Project Image */}
        <View style={styles.imageWrapper}>
          <SmartImage 
            source={item?.image_url || item?.banner_image_url || ''}
            style={styles.projectImage}
            showLoader={true}
            useDataUrl={false}
            onLoad={() => {
              // console.log('Project image loaded successfully:', item?.name)
            }}
            onError={(error) => console.error('Project image failed to load:', item?.name, error)}
          />
        </View>
        <View style={{flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center'}}>
          <View style={{width: '85%'}}>
            {/* Project Name */}
            <BaseTextBold style={styles.title}>{item.name}</BaseTextBold>
            {/* Project Description */}
            <BaseText numberOfLines={2} style={styles.content}>
              {item.description}
            </BaseText>
            {/* Arrow Button */}
          </View>
          <View style={styles.arrowContainer}>
            <TouchableOpacity style={styles.arrowCircle}
              onPress={() => geProject_Updates(item.name)}>
              <Imagepath.RightArrW width={32} height={32} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Card>
  );
  const renderUpcomingCard = () => (
    <View style={styles.upcomingCard}>
      <View style={styles.imageContainer}>
        {projects?.upcoming_projects?.banner_image_url ? (
          <SmartImage
            source={projects?.upcoming_projects?.banner_image_url}
            style={styles.image}
            showLoader={true}
            useDataUrl={false}
            onLoad={() => {
              // console.log('Upcoming projects banner loaded successfully')
            }}
            onError={(error) => console.error('Upcoming projects banner failed to load:', error)}
          />
        ) : (
          <Imagepath.BUILDING_2_SVG
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
          />
        )}
        <BaseTextBold
          style={{
            position: 'absolute',
            top: 100,
            left: 20,
            color: GlobalStyles.colors.White,
            fontSize: RFValue(14),
            fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
          }}>
          Upcoming Projects
        </BaseTextBold>
        <LinearGradient
          colors={GlobalStyles.colors.GradientColor1}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.diagonalCut}
        />
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => navigation.navigate('UpcomingProjects')}>
          <BaseTextBold style={styles.viewButtonBaseText}>
            View Projects
          </BaseTextBold>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <BaseTextBold style={styles.heading}>Construction Updates</BaseTextBold>

      {loading ? (
        <RenderShimmer />
      ) : (
        <FlatList
          data={projects?.projects || []}
          renderItem={renderProjectItem}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[GlobalStyles.colors.Dark_Blue]}
              tintColor={GlobalStyles.colors.Dark_Blue}
            />
          }
          ListHeaderComponent={renderUpcomingCard}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={{paddingBottom: 120}}
          ListEmptyComponent={
            <EmptyList
              title="No Confirmed Projects Yet"
              description="Once you’ve booked and confirmed a project, it will show up here."
              SvgIcon={Imagepath.EmptyProject}
            />
          }
        />
      )}
    </View>
  );
};

export default ProjectList;

const style = (colors: any) => StyleSheet.create({
  container: {
    height: '100%', 
    paddingHorizontal: wp('3'),
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey
  },
  heading: {
    marginTop: 0,
    fontSize: RFValue(18),
    marginBottom: 15,
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  upcomingCard: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 25,
    height: 140,
    position: 'relative',
    marginHorizontal:5
  },
  viewButton: {
    position: 'absolute',
    right: Platform.OS === 'ios' ? 25 : 25,
    top: Platform.OS === 'ios' ? 55 : 50,
    backgroundColor: 'transparent',
    paddingHorizontal: Platform.OS === 'ios' ? 15 : 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.White,
    marginLeft: Platform.OS === 'ios' ? 80 : 60,
    zIndex: 1000,
    paddingVertical:Platform.OS === 'ios' ? 10 : 0
  },
  viewButtonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(12),
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  card: {
    borderRadius: 20,
    padding: 0,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginHorizontal:5
  },
  imageWrapper: {
    padding: 16,
    paddingBottom: 0,
  },
  projectImage: {
    width: '100%',
    height: 140,
    borderRadius: 16,
    resizeMode: 'cover',
  },
  title: {
    fontSize: RFValue(14),
    color: colors.text1,
    fontWeight: 'bold',
    marginTop: 16,
    marginHorizontal: 16,
    marginBottom: 6,
  },
  content: {
    fontSize: RFValue(12),
    color: colors.text1,
    marginHorizontal: 16,
    marginBottom: 20,
    lineHeight: RFValue(17),
  },
  arrowContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 16,
    alignSelf: 'flex-end'
  },
  arrowCircle: {
    // backgroundColor: '#1566D6',
    // borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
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
    left: '45%',
    width: 300,
    height: 300,
    backgroundColor: Platform.OS === 'ios' ? GlobalStyles.colors.Blue_Color  : GlobalStyles.colors.White,
    transform: [{rotate: '45deg'}],
  },
});
