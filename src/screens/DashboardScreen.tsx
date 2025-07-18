import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  AppState,
  FlatList,
  Image,
} from 'react-native';
import * as Progress from 'react-native-progress';
import {useNavigation} from '@react-navigation/native';
import ConstructionChart from '../components/ConstructionChart';
import ReferImage from '../assets/SVGImages/refer.svg';
import FaqMsg from '../assets/SVGImages/faqMsg.svg';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import {useDispatch, useSelector} from 'react-redux';
import {getDashboardData} from '../redux/Slices/authSlice/thunk';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {RFValue} from 'react-native-responsive-fontsize';
import { setCurrentProjectId } from '../redux/Slices/authSlice/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const {width} = Dimensions.get('window');
const DashboardScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const dispatch = useDispatch();
  const dashboardData = useSelector((state: any) => state.user.dashboardData);
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  const currentProjectId = useSelector((state: any) => state.user.currentProjectId);
  const projects = dashboardData?.projects_data || [];
  const [activeIndex, setActiveIndex] = useState(0);
  console.log('currentProjectId',currentProjectId, projects)

  const scrollRef = useRef<ScrollView>(null);
  const chartRef = useRef<FlatList<any>>(null);

 

  // Set initial currentProjectId on mount or when projects change
  useEffect(() => {
    if (projects.length > 0 && !currentProjectId) {
      console.log('Dashborad setting project id',projects[0].propertyId,projects[0] )
      dispatch(setCurrentProjectId(projects[0].propertyId
      ));
    }
  }, [projects, currentProjectId, dispatch]);



  // Auto-scroll every 5 seconds
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     const nextIndex = (activeIndex + 1) % projects.length;
  //     scrollRef.current?.scrollTo({
  //       x: nextIndex * SCREEN_WIDTH,
  //       animated: true,
  //     });
  //     setActiveIndex(nextIndex);
  //     chartRef.current?.scrollToIndex({index: nextIndex, animated: true});
  //   }, 5000);

  //   return () => clearInterval(interval);
  // }, [activeIndex, projects.length]);

  // Restore cached indices on mount
  useEffect(() => {
    const restoreIndices = async () => {
      try {
        const savedActiveIndex = await AsyncStorage.getItem('dashboard_active_index');
        if (savedActiveIndex !== null && !isNaN(Number(savedActiveIndex))) {
          setActiveIndex(Number(savedActiveIndex));
          // Scroll to the saved index for banner
          setTimeout(() => {
            scrollRef.current?.scrollTo({
              x: Number(savedActiveIndex) * SCREEN_WIDTH,
              animated: false,
            });
            chartRef.current?.scrollToIndex?.({ index: Number(savedActiveIndex), animated: false });
          }, 100);
        }
      } catch (e) {
        // Ignore errors
      }
    };
    restoreIndices();
  }, []);

  // Save activeIndex to AsyncStorage whenever it changes
  useEffect(() => {
    AsyncStorage.setItem('dashboard_active_index', String(activeIndex));
  }, [activeIndex]);

  const handleScroll = (event: any) => {
    const xOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(xOffset / SCREEN_WIDTH);
    setActiveIndex(index);

    // Sync construction chart scroll
    chartRef.current?.scrollToIndex({index, animated: true});
    if (projects[index]?.propertyId) {
      console.log('projects[index]',projects[index])
      dispatch(setCurrentProjectId(projects[index].propertyId));
    }
    // Save index to AsyncStorage
    AsyncStorage.setItem('dashboard_active_index', String(index));
  };

  // Find the current project object (sync by propertyId)
  const currentProject = projects.find((p: any) => p.propertyId === currentProjectId) || projects[0];

  useEffect(() => {
    const params = {
      user_email: currentUser?.customerData?.matchedUser?.Email,
    };

    dispatch(getDashboardData(params))
      .unwrap()
      .then((response: any) => {
        // console.log('Dashboard response:', response);
      })
      .catch((error: any) => {
        console.error('Error fetching dashboard data:', error);
      });
  }, [dispatch]);

  const renderProgressCard = (
    title: string,
    percent: string | number,
    color: string,
    subBaseText: string,
    nav: keyof RootStackParamList | '',
  ) => (
    <TouchableOpacity
      style={styles.progressCard}
      onPress={() => {
        if (nav) navigation.navigate(nav as any);
      }}>
      <BaseTextBold style={styles.progressTitle}>{title}</BaseTextBold>
      <Progress.Circle
        size={100}
        progress={parseFloat(percent as string) / 100}
        showsText={false}
        thickness={18}
        color={color}
        unfilledColor="#eee"
        borderWidth={0}
      />
      <View style={styles.progressBaseTextWrap}>
        <BaseText style={styles.progressLabel}>{percent}%</BaseText>
        <BaseText style={styles.progressSubBaseText}>{subBaseText}</BaseText>
      </View>
    </TouchableOpacity>
  );

  const SHORTCUTS: {
    label: string;
    component?: React.FC<any>;
    screen?: keyof RootStackParamList;
  }[] = [
    {
      label: 'Bookings',
      component: Imagepath.BOOKINGS_SVG,
      screen: 'Bookings',
    },
    {
      label: 'Payments',
      component: Imagepath.PAYMENTS_SVG,
      screen: 'InvoiceList',
    },
    {
      label: 'Unit Details',
      component: Imagepath.UNIT_SVG,
      screen: 'UnitDetailList',
    },
    {label: 'Banking Partners', component: Imagepath.BANK_SVG, screen: 'Bank'},
  ];
  console.log('currentProject',currentProject)
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{paddingBottom: 100}}>
        <View style={{padding: 12}}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <BaseTextBold style={styles.welcomeBaseText}>
              Welcome {currentUser?.customerData?.matchedUser?.Name}
            </BaseTextBold>
            <FastImage
              source={Imagepath.HI_GIF}
              style={{width: 80, height: 80, marginBottom: 0}}
            />
          </View>
          <BaseTextBold style={styles.dateBaseText}>
            {new Intl.DateTimeFormat('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(new Date())}
          </BaseTextBold>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          scrollEventThrottle={16}>
          {projects.map((item: any, index: number) => (
            <View
              key={index}
              style={{width: SCREEN_WIDTH, paddingHorizontal: 20}}>
              <Image
                source={
                  item.image_url ? {uri: item.image_url} : {uri: item.image_url}
                }
                style={{
                  width: '100%',
                  height: 200,
                  borderRadius: 10,
                }}
                resizeMode="cover"
              />
              <BaseTextBold style={styles.carouselBaseText}>
                {item.project_name}
              </BaseTextBold>
            </View>
          ))}
        </ScrollView>
        <View style={styles.pagination}>
          {projects?.map((_: any, index: number) => (
            <View
              key={index}
              style={index === activeIndex ? styles.dotActive : styles.dot}
            />
          ))}
        </View>

        <View style={styles.card}>
          {SHORTCUTS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.item}
              onPress={() => {
                if (item.screen) navigation.navigate(item.screen as any);
              }}>
              {item.component && <item.component width={30} height={30} />}
              <BaseText style={styles.label}>{item.label}</BaseText>
            </TouchableOpacity>
          ))}
        </View>
        {/* Construction Charts - Horizontal Scroll */}
        <FlatList
          ref={chartRef}
          data={projects}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item: any, index: number) => `chart-${item.project_id}-${index}`}
          contentContainerStyle={{marginHorizontal: 0, marginTop: 0}}
          getItemLayout={(_, index) => ({
            length: wp(100),
            offset: wp(100) * index,
            index,
          })}
          renderItem={({item}: {item: any}) => (
            <View style={{width: wp(100)}}>
              {item.construction_status?.length > 0 ? (
                <ConstructionChart
                  construction_status={item.construction_status.map((status: any) => ({
                    ...status,
                    value: parseFloat(status.value),
                  }))}
                />
              ) : (
                <BaseText>No construction data available</BaseText>
              )}
            </View>
          )}
        />

        <TouchableOpacity
          style={[styles.infoCard, {bottom: 5}]}
          onPress={() => navigation.navigate('DocumentListScreen')}>
          <View style={{marginLeft: '2%'}}>
            <BaseTextBold style={styles.infoTitle}>Documents</BaseTextBold>
            <BaseText style={styles.infoSub}>
              My Documents, Project Documents
            </BaseText>
          </View>
          <Imagepath.DOCUMENTS_SVG
            style={{position: 'absolute', bottom: 0, right: 10}}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.infoCard}
          onPress={() => navigation.navigate('TdsScreen')}>
          <View style={{marginLeft: '2%'}}>
            <BaseTextBold style={styles.infoTitle}>
              How to pay TDS?
            </BaseTextBold>
            <BaseText style={styles.infoSub}>
              A Step-by-step guide to TDS payment
            </BaseText>
          </View>
          <Imagepath.TDS_SVG
            style={{position: 'absolute', bottom: 0, right: 10}}
          />
        </TouchableOpacity>

        {dashboardData && (
          <View style={styles.progressGrid}>
            {renderProgressCard(
              'Payments',
              currentProject?.payment_completion_percentage || 0,
              '#b074ff',
              'Complete',
              'InvoiceList',
            )}
            {renderProgressCard(
              'Handover',
              currentProject?.handover_completion_percentage || 0,
              '#279c48',
              'Complete',
              'HandoverList',
            )}
            {renderProgressCard(
              'Support',
              dashboardData?.support_completion_percentage,
              '#ff7e19',
              'Pending',
              'SupportScreen',
            )}
            {renderProgressCard(
              'Refer & Earn',
              dashboardData?.refer_completion_percentage,
              '#3ba8df',
              'Accepted',
              'ReferralList',
            )}
          </View>
        )}

        {/* Refer & Earn */}
        <LinearGradient
          colors={['#1C2E7C', '#0051A2']} // dark blue to rich blue
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.referralCard}>
          {/* Left side content */}
          <View style={{flex: 1, paddingRight: 10}}>
            <BaseTextBold style={styles.referralBaseText}>
              You love Ramky, your friends are going to love us too.
            </BaseTextBold>

            <TouchableOpacity
              style={styles.referralButton}
              onPress={() => navigation.navigate('ReferralList')}>
              <BaseText style={styles.referralButtonBaseText}>
                Refer & Earn Now
              </BaseText>
            </TouchableOpacity>
          </View>

          {/* Right side illustration */}
          <ReferImage width={90} height={90} style={styles.referralImage} />
        </LinearGradient>

        {/* FAQs */}
        <TouchableOpacity
          style={styles.faqCard}
          onPress={() => navigation.navigate('FaqScreen')}>
          <View>
            <BaseText style={styles.faqTitle}>FAQs</BaseText>
            <BaseText style={styles.faqSubtitle}>
              Billing, Agreement, Home Loan, etc.
            </BaseText>
          </View>
          <FaqMsg
            width={90}
            height={100}
            style={[styles.referralImage, {top: 20, right: 20}]}
          />
        </TouchableOpacity>

        {/* Help Section */}
        <View style={styles.helpCard}>
          <BaseTextBold style={styles.helpTitle}>
            We got your back!
          </BaseTextBold>
          <View style={styles.helpRow}>
            {[
              {
                icon: <Imagepath.BLOGS_SVG />,
                label: 'Blogs',
                screen: 'BlogList',
              },
              // {icon: <Imagepath.CALENDAR_HOME_SVG />, label: 'Calendar'},
              // {icon: <Imagepath.SCAN_SVG />, label: 'Scan N Pay'},
              {
                icon: <Imagepath.SERVICE_HOME_SVG />,
                label: 'Services',
                screen: 'Service',
              },
            ].map((item, index) => {
              const isTouchable = !!item.screen;
              const content = (
                <>
                  {item.icon}
                  <BaseTextBold style={styles.helpLabel}>
                    {item.label}
                  </BaseTextBold>
                </>
              );

              return isTouchable ? (
                <TouchableOpacity
                  key={index}
                  style={styles.helpItem}
                  onPress={() => navigation.navigate(item.screen!)}>
                  {content}
                </TouchableOpacity>
              ) : (
                <View key={index} style={styles.helpItem}>
                  {content}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: GlobalStyles.colors.Light_Grey},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: GlobalStyles.colors.White,
    borderBottomWidth: 0.5,
  },
  logo: {width: 36, height: 36, resizeMode: 'contain', marginRight: 12},
  welcomeBaseText: {fontSize: RFValue(20), marginTop: 20, marginLeft: 20},
  dateBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    marginLeft: 20,
    marginTop: -25,
    marginBottom: 0,
  },
  iconWrap: {flexDirection: 'row', alignItems: 'center'},
  card: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 16,
    marginBottom: 16,
    borderRadius: 16,
    marginHorizontal: 16,
    elevation: 4,
    shadowColor: GlobalStyles.colors.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  item: {
    alignItems: 'center',
    width: 80,
  },
  label: {
    fontSize: RFValue(13),
    textAlign: 'center',
    marginTop: 6,
  },
  infoCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 30,
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: RFValue(16),
    fontWeight: '600',
    right: 20,
  },
  infoSub: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    marginTop: 4,
    width: width * 0.55,
    right: 20,
  },
  infoImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  progressGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginTop: 20,
    marginHorizontal: 10,
  },
  progressCard: {
    width: width / 2.2,
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  progressBaseTextWrap: {
    position: 'absolute',
    top: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressLabel: {
    fontSize: RFValue(10),
    fontWeight: 'bold',
    color: GlobalStyles.colors.Dark_Grey,
    marginTop: '35%',
  },
  progressSubBaseText: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.Dark_Grey,
  },
  progressTitle: {
    fontSize: RFValue(13),
    fontWeight: '600',
    marginBottom: 20,
  },
  referralCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    height: 150,
  },

  referralBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(16),
    fontWeight: '600',
    marginBottom: 10,
  },

  referralButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
    borderRadius: 50,
  },

  referralButtonBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: '600',
  },

  referralImage: {
    marginLeft: 10,
  },

  faqCard: {
    flexDirection: 'row',
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  faqTitle: {
    fontSize: RFValue(16),
    fontWeight: '700',
    left: 8,
  },
  faqSubtitle: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Black,
    marginTop: 4,
    width: '60%',
    left: 8,
  },
  helpCard: {
    backgroundColor: GlobalStyles.colors.White,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
  },
  helpTitle: {
    fontSize: RFValue(14),
    fontWeight: '600',
    marginBottom: 16,
  },
  helpRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  helpItem: {
    alignItems: 'center',
    width: 60,
  },
  helpLabel: {
    fontSize: RFValue(11),
    color: GlobalStyles.colors.Dark_Grey,
    marginTop: 6,
    textAlign: 'center',
  },
  headingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  hiEmoji: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
  },

  headerWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  BaseTextContainer: {
    flexDirection: 'column',
  },
  gifIcon: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  tdsImageContainer: {
    position: 'relative',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: 60,
    height: 60,
  },
  tdsImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  tdsOverlayBaseText: {
    position: 'absolute',
    bottom: 4,
    fontSize: RFValue(14),
    fontWeight: 'bold',
    color: GlobalStyles.colors.White,
    paddingHorizontal: 4,
    borderRadius: 4,
    textAlign: 'left',
    marginRight: 20,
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
    marginVertical: 8,
    marginBottom: 15,
  },
  carouselBaseText: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    color: '#fff',
    fontSize: RFValue(20),
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },
});
