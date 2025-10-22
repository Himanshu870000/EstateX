import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  AppState,
  FlatList,
  Image,
  useColorScheme,
  Platform,
  RefreshControl,
  Linking,
} from 'react-native';
import * as Progress from 'react-native-progress';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import ConstructionChart from '../components/ConstructionChart';
import ReferImage from '../assets/SVGImages/refer.svg';
import FaqMsg from '../assets/SVGImages/faqMsg.svg';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import {useDispatch, useSelector} from 'react-redux';
import {
  getAppVersion,
  getDashboardData,
  getMaintainaceInfo,
} from '../redux/Slices/authSlice/thunk';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {RFValue} from 'react-native-responsive-fontsize';
import {setCurrentProjectId} from '../redux/Slices/authSlice/authSlice';
import {ThemeContext} from '../theme/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import EmptyList from '../ReusableComponents/EmptyList';
import SmartImage from '../components/Common/SmartImage';
import LastCardItemModal from '../components/LastCardItemModal/LastCardItemModal';
import DeviceInfo from 'react-native-device-info';
import ForceUpdateModal from '../components/ForceUpdateModal';
import UpdateAvailable from '../components/UpdateAvailable';
import MaintenanceModal from '../components/MaintenanceCard';
import { fetchAppUrls } from '../redux/Slices/appUrlSlice/thunk';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const {width} = Dimensions.get('window');

const DashboardScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const scheme = useColorScheme();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors, scheme);

  const dispatch = useDispatch();
  const dashboardData = useSelector((state: any) => state.user.dashboardData);
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  const currentProjectId = useSelector(
    (state: any) => state.user.currentProjectId,
  );
  const projects = dashboardData?.projects_data || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [versionDetail, setVersionDetail] = useState(null);
  const {userInfo, is_login} = useSelector((state: RootState) => state.user);
  const [isUnderMaintenance, setIsUnderMaintenance] = useState(false);
  const [underMaintenanceInfo, setUnderMaintenanceInfo] = useState(null);
  const [isForceUpdate, setIsForceUpdate] = useState(false);
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);

  const scrollRef = useRef<FlatList<any>>(null);
  const chartRef = useRef<FlatList<any>>(null);
  const isProgrammaticScroll = useRef(false);
  const handleContinueClick = () => {
    setIsUnderMaintenance(false);
  };

  const isFocused = useIsFocused()

  useEffect(() => {
    if (isFocused) {
      dispatch(fetchAppUrls());
    }
  }, [isFocused, dispatch]);  

  useEffect(() => {
    if (projects?.length > 0 && !currentProjectId) {
      // console.log(
      //   'Dashborad setting project id',
      //   projects[0].propertyId,
      //   projects[0],
      //   );
      dispatch(setCurrentProjectId(projects[0].propertyId));
    }
  }, [projects, currentProjectId, dispatch]);

  // console.log(projects);

  useEffect(() => {
    const restoreIndices = async () => {
      try {
        const savedActiveIndex = await AsyncStorage.getItem(
          'dashboard_active_index',
        );
        if (savedActiveIndex !== null && !isNaN(Number(savedActiveIndex))) {
          setActiveIndex(Number(savedActiveIndex));
          // Scroll to the saved index for banner
          setTimeout(() => {
            scrollRef.current?.scrollToOffset({
              offset: Number(savedActiveIndex) * SCREEN_WIDTH,
              animated: false,
            });
            projects.length > 0 &&
              projects[0]?.construction_status.length > 0 &&
              chartRef.current?.scrollToIndex?.({
                index: Number(savedActiveIndex),
                animated: false,
              });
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

  // Existing handleScroll for banner FlatList
  const handleScroll = (event: any) => {
    if (isProgrammaticScroll.current) {
      isProgrammaticScroll.current = false;
      return;
    }
    const xOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(xOffset / SCREEN_WIDTH);
    setActiveIndex(index);
    // Sync construction chart scroll
    isProgrammaticScroll.current = true;
    projects && chartRef.current?.scrollToIndex({index, animated: true});
    isProgrammaticScroll.current = true;
    scrollRef.current?.scrollToOffset({
      offset: index * SCREEN_WIDTH,
      animated: true,
    });
    if (projects[index]?.propertyId) {
      dispatch(setCurrentProjectId(projects[index].propertyId));
    }
    AsyncStorage.setItem('dashboard_active_index', String(index));
  };

  // Find the current project object (sync by propertyId)
  const currentProject =
    projects.find((p: any) => p.propertyId === currentProjectId) || projects[0];

  // Function to fetch dashboard data
  const fetchDashboardData = async () => {
    const params = {
      user_email: currentUser?.customerData?.matchedUser?.Email,
    };

    try {
      await dispatch(getDashboardData(params) as any).unwrap();
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  // Function to handle refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, [dispatch]);

  useEffect(() => {
    handleVersioning();
  }, []);

  const handleVersioning = () => {
    dispatch(getAppVersion())
      .unwrap()
      .then(res => {
        // console.log('response in app version ---->', res);

        const readableVersion = parseInt(
          DeviceInfo.getReadableVersion().replaceAll('.', ''),
        );

        // console.log('Readable version:', readableVersion);
        // console.log('Firestore Android version:', res?.android?.appUrl);
        // console.log('Firestore iOS version:', res?.iOS?.appUrl);

        const version = Platform.select({
          android: res?.android,
          ios: res?.iOS,
        });

        setVersionDetail(version);
        dispatch(getMaintainaceInfo())
          .unwrap()
          .then(response => {
            // console.log(
            //   'maintenance response ---->',
            //   response?.underMaintenance,
            //   );
            if (response?.underMaintenance) {
              setTimeout(() => {
                setIsUnderMaintenance(response?.underMaintenance);
                // console.log('maintenance setime out true ---->');
                setUnderMaintenanceInfo(response);
              }, 1000);
            } else {
              if (readableVersion < version?.currentVersion) {
                if (version?.forceUpdate) {
                  setTimeout(() => {
                    setIsForceUpdate(true);
                  }, 1000);
                } else {
                  setTimeout(() => {
                    setIsUpdateAvailable(true);
                  }, 1000);
                }
              } else {
                setIsUpdateAvailable(false);
                setIsForceUpdate(false);
              }
            }
          });
      });
  };

  const handleForceUpdate = useCallback(() => {
    // console.log('IOS app URL ---->', versionDetail.appUrl);
    Linking.openURL(versionDetail?.appUrl);
  });

  // const renderProgressCard = (
  //   title: string,
  //   percent: string | number,
  //   color: string,
  //   subBaseText: string,
  //   nav: keyof RootStackParamList | '',
  // ) => {
  //   const isPercentage = title === 'Payments' || title === 'Handover';
  //   const displayValue = isPercentage ? `${percent}%` : percent;
  //   const progressValue = isPercentage ? parseFloat(percent as string) / 100 : 0.5; // Default 50% for non-percentage cards

  //   return (
  //     <TouchableOpacity
  //       style={styles.progressCard}
  //       onPress={() => {
  //         if (nav) navigation.navigate(nav as any);
  //       }}>
  //       <BaseTextBold style={styles.progressTitle}>{title}</BaseTextBold>
  //       <View style={styles.progressCircleContainer}>
  //         <Progress.Circle
  //           size={89}
  //           progress={progressValue}
  //           showsText={false}
  //           thickness={15}
  //           color={color}
  //           unfilledColor="#f0f0f0"
  //           borderWidth={0}
  //         />
  //         <View style={styles.progressBaseTextWrap}>
  //           <BaseTextBold style={styles.progressLabel}>{displayValue}</BaseTextBold>
  //           <BaseText style={styles.progressSubBaseText}>{subBaseText}</BaseText>
  //         </View>
  //       </View>
  //     </TouchableOpacity>
  //   );
  // };

  const renderProgressCard = (
    title: string,
    percent: string | number,
    color: string,
    subBaseText: string,
    nav: keyof RootStackParamList | '',
    supportValue?: string | number,
    referValue?: string | number,
  ) => {
    const isPercentage = title === 'Payments' || title === 'Handover';

    // ✅ Determine display value
    let displayValue: string;
    if (title === 'Support') {
      displayValue = `${supportValue ?? percent}`; // show actual support value
    } else if (title === 'Refer & Earn') {
      displayValue = `${referValue ?? percent}`; // show actual refer value
    } else if (isPercentage) {
      displayValue = `${percent}%`;
    } else {
      displayValue = `${percent}`;
    }

    // ✅ Calculate progress value
    let progressValue = 0;
    if (isPercentage) {
      progressValue = Math.min(
        Math.max(parseFloat(percent as string) / 100, 0),
        1,
      );
    } else if (title === 'Support' || title === 'Refer & Earn') {
      progressValue = Math.min(
        Math.max(parseFloat(percent as string) / 100, 0),
        1,
      );
    } else {
      progressValue = 0.5; // fallback
    }

    // ✅ Disable card if Handover is 0
    const isDisabled = title === 'Handover' && Number(percent) === 0;

    return (
      <TouchableOpacity
        style={[
          styles.progressCard,
          isDisabled && {backgroundColor: '#e0e0e0', opacity: 0.3},
        ]}
        activeOpacity={isDisabled ? 1 : 0.7}
        onPress={() => {
          if (!isDisabled && nav) {
            navigation.navigate(nav as any);
          }
        }}
        disabled={isDisabled}>
        <BaseTextBold
          style={[styles.progressTitle, isDisabled && {color: '#999'}]}>
          {title}
        </BaseTextBold>

        <View style={styles.progressCircleContainer}>
          <Progress.Circle
            size={Platform.OS === 'ios' ? 100 : 110}
            progress={progressValue}
            showsText={false}
            thickness={Platform.OS === 'ios' ? 16 : 18}
            color={isDisabled ? '#aaa' : color}
            unfilledColor="#f0f0f0"
            borderWidth={0}
          />
          <View style={styles.progressBaseTextWrap}>
            <BaseTextBold
              style={[styles.progressLabel, isDisabled && {color: '#999'}]}>
              {displayValue}
            </BaseTextBold>
            <BaseText
              style={[
                styles.progressSubBaseText,
                isDisabled && {color: '#000'},
              ]}>
              {subBaseText}
            </BaseText>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const SHORTCUTS: {
    label: string;
    component?: React.FC<any>;
    screen?: keyof RootStackParamList;
  }[] = [
    {
      label: 'Bookings',
      component:
        colors?.currentTheme == 'dark'
          ? Imagepath.Bookings_D
          : Imagepath.BOOKINGS_SVG,
      screen: 'Bookings',
    },
    {
      label: 'Invoices',
      component:
        colors?.currentTheme == 'dark'
          ? Imagepath.Payments_D
          : Imagepath.PAYMENTS_SVG,
      screen: 'InvoiceList',
    },
    {
      label: 'Statement of Accounts',
      component:
        colors?.currentTheme == 'dark' ? Imagepath.Unit_D : Imagepath.UNIT_SVG,
      screen: 'UnitDetailList',
    },
    {
      label: 'Banking Partners',
      component:
        colors?.currentTheme == 'dark' ? Imagepath.Bank_D : Imagepath.BANK_SVG,
      screen: 'Bank',
    },
  ];
  // console.log('currentProject', currentProject);
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{paddingBottom: 150}}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[GlobalStyles.colors.Dark_Blue]}
            tintColor={GlobalStyles.colors.Dark_Blue}
            progressBackgroundColor={
              colors?.currentTheme === 'dark'
                ? GlobalStyles.colors.Dark_Card_Bg
                : GlobalStyles.colors.White
            }
          />
        }>
        <View style={{padding: 12, paddingTop: -10}}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginTop: -5,
            }}>
            <BaseTextBold style={styles.welcomeBaseText}>
              Welcome {currentUser?.customerData?.matchedUser?.Name}!
            </BaseTextBold>
            <FastImage
              source={Imagepath.HI_GIF}
              style={{width: 60, height: 60, marginTop: '2%'}}
            />
          </View>
          <BaseTextBold style={styles.dateBaseText}>
            {new Intl.DateTimeFormat('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
              .format(new Date())
              .replace(/ (\w+) (\d{4})$/, ' $1, $2')}
          </BaseTextBold>
        </View>

        {/* Project Banner - Horizontal FlatList instead of ScrollView */}
        {(projects.length == 0 || undefined) && (
          <View
            style={{
              width: SCREEN_WIDTH - 40,
              alignSelf: 'center',
              paddingVertical: 30,
              borderRadius: 12,
              flex: 1,
              justifyContent: 'center',
              elevation: 2,
              backgroundColor:
                colors?.currentTheme === 'dark'
                  ? GlobalStyles.colors.Dark_Card_Bg
                  : GlobalStyles.colors.White,
            }}>
            <View
              style={{
                justifyContent: 'center',
                width: '100%',
                alignItems: 'center',
                paddingHorizontal: 30,
                gap: 20,
              }}>
              <Imagepath.NoProject width={40} height={40} />
              <BaseTextBold style={{textAlign: 'center'}}>
                {'No Projects Yet'}
              </BaseTextBold>
              <BaseText style={{textAlign: 'center'}}>
                {'We’ll list your projects here once they’re assigned to you.'}
              </BaseText>
            </View>
          </View>
        )}
        <FlatList
          ref={scrollRef}
          data={projects}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          scrollEventThrottle={16}
          nestedScrollEnabled
          keyExtractor={(_, index) => `banner-${index}`}
          renderItem={({item, index}) => (
            <View
              key={index}
              style={{width: SCREEN_WIDTH, paddingHorizontal: 20}}>
              <SmartImage
                source={item.image_url || ''}
                style={{
                  width: '100%',
                  height: 200,
                  borderRadius: 10,
                }}
                resizeMode="cover"
                showLoader={true}
                loaderColor={GlobalStyles.colors.Dark_Blue}
                onLoad={() => {
                  // console.log('Banner image loaded successfully')
                }}
                onError={error =>
                  console.error('Banner image failed to load:', error)
                }
              />
              <BaseTextBold style={styles.carouselBaseText}>
                {item.project_name}
              </BaseTextBold>
            </View>
          )}
        />
        <View style={styles.pagination}>
          {projects?.map((_: any, index: number) => (
            <View
              key={index}
              style={index === activeIndex ? styles.dotActive : styles.dot}
            />
          ))}
        </View>

        <View style={styles.shortcutsWrapper}>
          <View style={styles.shortcutsContainer}>
            {SHORTCUTS.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.shortcutItem}
                onPress={() => {
                  if (item.screen) navigation.navigate(item.screen as any);
                }}>
                <View style={styles.iconContainer}>
                  {item.component && <item.component width={36} height={36} />}
                </View>
                <BaseText style={styles.shortcutLabel}>{item.label}</BaseText>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {/* Construction Charts - Horizontal Scroll */}
        <FlatList
          ref={chartRef}
          data={projects}
          horizontal
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          keyExtractor={(item: any, index: number) =>
            `chart-${item.project_id}-${index}`
          }
          contentContainerStyle={{marginHorizontal: 0, marginTop: 0}}
          // style={{ height: 300, marginBottom: 20 }}
          getItemLayout={(_, index) => ({
            length: wp(100),
            offset: wp(100) * index,
            index,
          })}
          renderItem={({item}: {item: any}) => {
            const mappedData = item.construction_status?.map((status: any) => ({
              ...status,
              value: parseFloat(status.value),
            }));
            return (
              <View style={{width: wp(100)}}>
                {item.construction_status?.length > 0 ? (
                  <ConstructionChart construction_status={mappedData} />
                ) : (
                  <View
                    style={{
                      width: SCREEN_WIDTH - 40,
                      alignSelf: 'center',
                      paddingVertical: 30,
                      marginBottom: 20,
                      marginTop: 10,
                      borderRadius: 16,
                      backgroundColor:
                        colors?.currentTheme === 'dark'
                          ? GlobalStyles.colors.Dark_Card_Bg
                          : GlobalStyles.colors.White,
                      elevation: 4,
                      shadowColor:
                        colors?.currentTheme === 'dark'
                          ? GlobalStyles.colors.White
                          : GlobalStyles.colors.Black,
                      shadowOpacity:
                        colors?.currentTheme === 'dark' ? 0.1 : 0.1,
                      shadowOffset: {width: 0, height: 2},
                      shadowRadius: 6,
                    }}>
                    <BaseTextBold
                      style={{
                        fontSize: RFValue(16),
                        fontWeight: '600',
                        marginBottom: 20,
                        textAlign: 'center',
                        color:
                          colors?.currentTheme === 'dark'
                            ? GlobalStyles.colors.White
                            : GlobalStyles.colors.Black,
                      }}>
                      Construction Status
                    </BaseTextBold>
                    <View
                      style={{
                        justifyContent: 'center',
                        width: '100%',
                        alignItems: 'center',
                        paddingHorizontal: 30,
                        gap: 24,
                      }}>
                      <Imagepath.NoConstruction width={60} height={60} />
                      <BaseTextBold
                        style={{
                          textAlign: 'center',
                          fontSize: RFValue(14),
                          marginBottom: 8,
                          color:
                            colors?.currentTheme === 'dark'
                              ? GlobalStyles.colors.White
                              : GlobalStyles.colors.Black,
                        }}>
                        Construction Updates Coming Soon
                      </BaseTextBold>
                      <BaseText
                        style={{
                          textAlign: 'center',
                          fontSize: RFValue(12),
                          color:
                            colors?.currentTheme === 'dark'
                              ? GlobalStyles.colors.White
                              : GlobalStyles.colors.Dark_Card_Bg,
                          lineHeight: 18,
                        }}>
                        We'll update this section once construction begins or
                        data is shared.
                      </BaseText>
                    </View>
                  </View>
                )}
              </View>
            );
          }}
          onMomentumScrollEnd={handleScroll}
        />
        {console.log(projects)}

        <TouchableOpacity
          style={[styles.infoCard, {marginBottom: '5%'}]}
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
          style={[styles.infoCard, {marginBottom: 0}]}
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
              'Invoices',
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
              'HandoverChecklist',
            )}
            {renderProgressCard(
              'Support',
              dashboardData?.support_completion_percentage || 0,
              '#ff7e19',
              'Pending',
              'SupportScreen',
              dashboardData?.supportValue,
            )}
            {renderProgressCard(
              'Refer & Earn',
              dashboardData?.refer_completion_percentage || 0,
              '#3ba8df',
              'Accepted',
              'ReferralList',
              undefined,
              dashboardData?.referValue,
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
                icon:
                  colors?.currentTheme == 'dark' ? (
                    <Imagepath.Blogs_D width={50} height={50} />
                  ) : (
                    <Imagepath.BLOGS_SVG width={50} height={50} />
                  ),
                label: 'Blogs',
                screen: 'BlogList',
              },
              // {icon: <Imagepath.CALENDAR_HOME_SVG />, label: 'Calendar'},
              // {icon: <Imagepath.SCAN_SVG />, label: 'Scan N Pay'},
              {
                icon:
                  colors?.currentTheme == 'dark' ? (
                    <Imagepath.Service_D width={50} height={50} />
                  ) : (
                    <Imagepath.SERVICE_HOME_SVG width={50} height={50} />
                  ),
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
                  onPress={() => navigation.navigate(item.screen as any)}>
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

      <UpdateAvailable
        visible={isUpdateAvailable}
        onLater={() => setIsUpdateAvailable(false)}
        onInstallNow={handleForceUpdate}
      />

      <ForceUpdateModal
        visible={isForceUpdate}
        onInstallNow={handleForceUpdate}
      />
      <MaintenanceModal
        visible={isUnderMaintenance}
        onInstallNow={handleContinueClick}
      />
    </View>
  );
};

export default DashboardScreen;

const style = (colors: any, scheme: 'light' | 'dark' | null) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Black
          : GlobalStyles.colors.Light_Grey,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: GlobalStyles.colors.White,
      borderBottomWidth: 0.5,
    },
    logo: {width: 36, height: 36, resizeMode: 'contain', marginRight: 12},
    welcomeBaseText: {
      fontSize: RFValue(16),
      marginTop: 10,
      paddingRight: '10%',
      width: '80%',
      marginLeft: 10,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    dateBaseText: {
      fontSize: RFValue(12),
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Dark_Card_Bg,
      marginLeft: 10,
      marginTop: -5,
      marginBottom: 0,
    },
    card: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Dark_Card_Bg
          : colors.background,
      paddingVertical: 16,
      marginBottom: '5%',
      borderRadius: 16,
      marginHorizontal: 16,
      elevation: 4,
      shadowColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: colors?.currentTheme === 'dark' ? 0.1 : 0.1,
      shadowRadius: 8,
    },
    shortcutsWrapper: {
      alignItems: 'center',
    },
    shortcutsIndicator: {
      width: 40,
      height: 6,
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      borderRadius: 3,
      marginBottom: 8,
    },
    shortcutsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
      paddingVertical: 24,
      marginBottom: 10,
      borderRadius: 20,
      marginHorizontal: 16,
      elevation: 4,
      shadowColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: colors?.currentTheme === 'dark' ? 0.1 : 0.15,
      shadowRadius: 12,
    },
    shortcutItem: {
      alignItems: 'center',
      flex: 1,
      paddingHorizontal: 8,
      minHeight: 80,
    },
    iconContainer: {
      marginBottom: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shortcutLabel: {
      fontSize: RFValue(12),
      textAlign: 'center',
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      fontWeight: '500',
      lineHeight: 16,
      maxWidth: 80,
    },
    item: {
      alignItems: 'center',
      width: 80,
    },
    label: {
      fontSize: RFValue(11),
      textAlign: 'center',
      marginTop: 6,
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    infoCard: {
      marginHorizontal: 16,
      // marginTop: 12,
      padding: 30,
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
      borderRadius: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      elevation: 2,
      marginBottom: 10,
    },
    infoTitle: {
      fontSize: RFValue(14),
      fontWeight: '600',
      right: 20,
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    infoSub: {
      fontSize: RFValue(12),
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Dark_Card_Bg,
      width: width * 0.55,
      right: 20,
    },
    progressGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-around',
      marginTop: 20,
      marginHorizontal: Platform.OS === 'ios' ? 9 : 10,
      paddingHorizontal: 0,
    },
    progressCard: {
      width: width / 2.2,
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
      borderRadius: 12,
      padding: Platform.OS === 'ios' ? 15 : 16,
      alignItems: 'center',
      marginBottom: 20,
      elevation: 2,
      shadowColor:
        Platform.OS === 'ios'
          ? colors?.currentTheme === 'dark'
            ? GlobalStyles.colors.White
            : GlobalStyles.colors.Black
          : undefined,
      shadowOffset: Platform.OS === 'ios' ? {width: 0, height: 2} : undefined,
      shadowOpacity:
        Platform.OS === 'ios'
          ? colors?.currentTheme === 'dark'
            ? 0.1
            : 0.1
          : undefined,
      shadowRadius: Platform.OS === 'ios' ? 4 : undefined,
    },
    progressCircleContainer: {
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: 8,
    },
    progressBaseTextWrap: {
      position: 'absolute',
      top: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    progressLabel: {
      fontSize: RFValue(10),
      fontWeight: 'bold',
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Dark_Card_Bg,
      textAlign: 'center',
      marginBottom: Platform.OS === 'ios' ? 2 : 3,
    },
    progressSubBaseText: {
      fontSize: RFValue(11),
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Dark_Card_Bg,
      textAlign: 'center',
    },
    progressTitle: {
      fontSize: RFValue(14),
      fontWeight: '600',
      marginBottom: 20,
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    referralCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: 16,
      padding: Platform.OS == 'ios' ? -20 : 20,
      marginHorizontal: 16,
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Dark_Card_Bg
          : GlobalStyles.colors.White,
      marginTop: 0,
      shadowColor:
        colors?.currentTheme === 'dark' ? GlobalStyles.colors.White : '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: colors?.currentTheme === 'dark' ? 0.1 : 0.1,
      shadowRadius: 6,
      elevation: 4,
      height: 150,
    },

    referralBaseText: {
      color:
        scheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: '600',
      marginBottom: 10,
      marginLeft: Platform.OS === 'ios' ? 20 : 0,
    },
    referralButton: {
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.White,
      paddingHorizontal: 14,
      paddingVertical: Platform.OS === 'ios' ? 10 : 5,
      alignSelf: 'flex-start',
      borderRadius: 50,
      marginLeft: Platform.OS === 'ios' ? 20 : 0,
      marginTop: Platform.OS === 'ios' ? 10 : 0,
      marginBottom: Platform.OS === 'android' ? 10 : 0,
    },
    referralButtonBaseText: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Dark_Blue,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },

    referralImage: {
      marginLeft: 10,
      right: Platform.OS === 'ios' ? 10 : -10,
    },

    faqCard: {
      flexDirection: 'row',
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
      borderRadius: 16,
      marginHorizontal: 16,
      marginTop: 20,
      padding: 8,
      justifyContent: 'space-between',
      alignItems: 'center',
      elevation: 2,
    },
    faqTitle: {
      fontSize: RFValue(14),
      fontWeight: '700',
      left: 8,
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    faqSubtitle: {
      fontSize: RFValue(12),
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      marginTop: 4,
      width: '60%',
      left: 8,
    },
    helpCard: {
      backgroundColor:
        colors?.currentTheme === 'dark' ? '#262626' : GlobalStyles.colors.White,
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
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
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
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Dark_Card_Bg,
      marginTop: 6,
      textAlign: 'center',
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    hiEmoji: {
      width: 36,
      height: 36,
      resizeMode: 'contain',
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
      color: colors.white,
      fontSize: RFValue(20),
      textShadowColor: 'rgba(0,0,0,0.5)',
      textShadowOffset: {width: 1, height: 1},
      textShadowRadius: 4,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
  });
