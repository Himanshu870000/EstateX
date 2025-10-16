import React, {useEffect, useState, useContext} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  AppState,
  Platform,
} from 'react-native';
import UpcomingCard from '../components/VisitTypes/UpcomingCard';
import CompletedCard from '../components/VisitTypes/CompletedCard';
import CancelledCard from '../components/VisitTypes/CancelledCard';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {RootStackParamList} from '../navigation/type';
import {useSelector} from 'react-redux';
import {useAppDispatch} from './SplashScreen';
import {getVisits} from '../redux/Slices/authSlice/thunk';
import {
  updateCurrentFeedbackStatus,
  setCurrentVisit,
  setActiveVisitTab,
} from '../redux/Slices/authSlice/authSlice';
import BaseTextBold from '../components/Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {ThemeContext} from '../theme/ThemeProvider';

const types = ['Upcoming', 'Completed', 'Cancelled'] as const;
type VisitType = (typeof types)[number];

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'VisitScreen'
>;

// Helper to render shimmer for each tab
const renderTabShimmer = () => (
  <View>
    {[...Array(4)].map((_, i) => (
      <ShimmerPlaceholder
        key={i}
        LinearGradient={LinearGradient}
        style={{
          marginBottom: 16,
          height: 150,
          borderRadius: 12,
          width: '100%',
        }}
        shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
      />
    ))}
  </View>
);

const VisitScreen: React.FC = () => {
  const [selectedType, setSelectedType] = useState<VisitType>('Upcoming');
  const dispatch = useAppDispatch();
  const fullVisitsState = useSelector((state: any) => state.user.visits);
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  const loading = useSelector((state: any) => state.user.loading);
  const currentVisit = useSelector(
    (state: any) => state.user.visits?.current_visit,
  );
  const activeVisitTab = useSelector((state: any) => state.user.activeVisitTab);
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  useEffect(() => {
    refreshVisits();
  }, []);

  // Handle activeTab parameter from navigation
  useEffect(() => {
    if (activeVisitTab) {
      // console.log(
        // '🔍 VisitScreen - setting active tab from Redux:',
        // activeVisitTab,
      // );
      setSelectedType(activeVisitTab as VisitType);
      // Clear the active tab after setting it
      dispatch(setActiveVisitTab(null));
    }
  }, [activeVisitTab, dispatch]);

  // Reusable custom method to handle visit press for all visit types
  const handleVisitPress = async (visit: any, visitType: VisitType) => {
    try {
      // console.log(
      //   '🔍 VisitScreen - handleVisitPress called for visit:',
      //   JSON.stringify(visit, null, 2),
      //   'type:',
      //   visitType,
      //   );
      // console.log('🔍 VisitScreen - visit keys:', Object.keys(visit));

      // First, fetch the complete visit details from API
      const param = {
        visitId: visit.visit_id,
        userEmail: currentUser?.customerData?.matchedUser?.Email,
      };

      // console.log('🔍 VisitScreen - calling getVisits with params:', param);

      // Call the API to get complete visit details
      const response = await dispatch(getVisits(param)).unwrap();
      // console.log('🔍 VisitScreen - getVisits API response:', JSON.stringify(response, null, 2));

      // Check if the API response contains the current_visit data we need
      if ((response as any)?.current_visit?.visit_details) {
        // console.log(
        //   '🔍 VisitScreen - API response contains current_visit data, using it directly',
        //   );

        // Use the complete data from the API response
        dispatch(setCurrentVisit((response as any).current_visit));
      } else {
        // console.log(
        //   '🔍 VisitScreen - API response missing current_visit data, creating fallback structure',
        //   );
        // console.log('🔍 VisitScreen - visit object for fallback:', JSON.stringify(visit, null, 2));
        // console.log('🔍 VisitScreen - visit.completed_date:', visit.completed_date);
        // console.log('🔍 VisitScreen - visit.completed_time:', visit.completed_time);
        // console.log('🔍 VisitScreen - visit.visit_CompletedDate:', visit.visit_CompletedDate);
        // console.log('🔍 VisitScreen - visit.visit_completed_date:', visit.visit_completed_date);
        // console.log('🔍 VisitScreen - visit.visit_completed_time:', visit.visit_completed_time);
        // console.log('🔍 VisitScreen - visit keys:', Object.keys(visit));

        // Get existing current visit data that might contain unit details
        const existingCurrentVisit = fullVisitsState?.current_visit;

        // Create fallback structure if API doesn't have current_visit
        const currentVisitData = {
          visit_details: {
            visit_info: {
              visit_id: visit.visit_id,
              visit_time: visit.visit_time,
              visit_date: visit.visit_date,
              visit_completed_time:
                visitType === 'Completed' ? (visit.completed_time || visit.visit_completed_time || visit.visit_CompletedTime || visit.visit_time) : '',
              visit_completed_date:
                visitType === 'Completed' ? (visit.completed_date || visit.visit_completed_date || visit.visit_CompletedDate || visit.visit_date) : '',
              status: visit.status,
              crm_person: visit.crm_person,
              feedBackStatus: visit.feedBackStatus || false,
            },
            property_name: visit.property_name,
            address: visit.address,
            location: {
              latitude: visit.latitude || '12.9716',
              longitude: visit.longitude || '77.5946',
            },
            // Use unit details from API response or fallback to existing data
            unit_details: (response as any)?.current_visit?.visit_details
              ?.unit_details ||
              existingCurrentVisit?.visit_details?.unit_details || {
                unit_number: 'N/A',
                type: 'N/A',
                super_built_up_area: 'N/A',
                customer_id: 'N/A',
              },
            booking_id:
              (response as any)?.current_visit?.visit_details?.booking_id ||
              existingCurrentVisit?.visit_details?.booking_id ||
              'N/A',
          },
        };

        dispatch(setCurrentVisit(currentVisitData));
      }

      // Navigate based on visit type
      setTimeout(() => {
        switch (visitType) {
          case 'Upcoming':
            navigation.navigate('UpcomingDetails');
            break;
          case 'Completed':
            navigation.navigate('CompletedDetails');
            break;
          case 'Cancelled':
            navigation.navigate('CancelledDetails');
            break;
          default:
            navigation.navigate('UpcomingDetails');
        }
      }, 10);
    } catch (error) {
      console.error('🔍 VisitScreen - Error in handleVisitPress:', error);
      // Fallback: navigate based on visit type without setting current visit
      setTimeout(() => {
        switch (visitType) {
          case 'Upcoming':
            navigation.navigate('UpcomingDetails');
            break;
          case 'Completed':
            navigation.navigate('CompletedDetails');
            break;
          case 'Cancelled':
            navigation.navigate('CancelledDetails');
            break;
          default:
            navigation.navigate('UpcomingDetails');
        }
      }, 10);
    }
  };

  const onPressfeedback = async (params: any) => {
    // console.log('🔍 VisitScreen - onPressfeedback called with params:', params);
    // console.log('🔍 VisitScreen - visit object:', params?.visit);

    const param = {
      visitId: params?.visit?.visit_id,
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };

    // Get existing current visit data that might contain unit details
    const existingCurrentVisit = fullVisitsState?.current_visit;
    // console.log(
    //   '🔍 VisitScreen - existing current visit data for feedback:',
    //   existingCurrentVisit,
    //   );

    // Set current visit for feedback
    if (params?.visit) {
      // console.log(
      //   '🔍 VisitScreen - setting current visit for feedback:',
      //   params.visit,
      //   );
      const currentVisitData = {
        visit_details: {
          visit_info: {
            visit_id: params.visit.visit_id,
            visit_time: params.visit.visit_time,
            visit_date: params.visit.visit_date,
            visit_completed_time: params.visit.visit_time,
            visit_completed_date: params.visit.visit_date,
            status: params.visit.status,
            crm_person: params.visit.crm_person,
            feedBackStatus: params.visit.feedBackStatus,
          },
          property_name: params.visit.property_name,
          address: params.visit.address,
          location: {
            latitude: params.visit.latitude || '12.9716',
            longitude: params.visit.longitude || '77.5946',
          },
          unit_details: {
            unit_number:
              params.visit.unit_number ||
              params.visit.unit_details?.unit_number ||
              existingCurrentVisit?.visit_details?.unit_details?.unit_number ||
              'N/A',
            type:
              params.visit.type ||
              params.visit.unit_details?.type ||
              existingCurrentVisit?.visit_details?.unit_details?.type ||
              'N/A',
            super_built_up_area:
              params.visit.super_built_up_area ||
              params.visit.unit_details?.super_built_up_area ||
              existingCurrentVisit?.visit_details?.unit_details
                ?.super_built_up_area ||
              'N/A',
            customer_id:
              params.visit.customer_id ||
              params.visit.unit_details?.customer_id ||
              existingCurrentVisit?.visit_details?.unit_details?.customer_id ||
              'N/A',
          },
          booking_id:
            params.visit.booking_id ||
            existingCurrentVisit?.visit_details?.booking_id ||
            'N/A',
        },
      };
      // dispatch(setCurrentVisit(currentVisitData));
    }

    // Set feedback status based on the visit's feedBackStatus
    const feedbackStatus = params?.visit?.feedBackStatus ?? false;
    // console.log(
    //   '🔍 VisitScreen - visit feedBackStatus:',
    //   params?.visit?.feedBackStatus,
    //   );
    // console.log('🔍 VisitScreen - setting feedbackStatus to:', feedbackStatus);
    // console.log(
    //   '🔍 VisitScreen - visit_id being used:',
    //   params?.visit?.visit_id,
    //   );

    // Update Redux state with the correct feedback status
    dispatch(updateCurrentFeedbackStatus(feedbackStatus));

    navigation.navigate('Feedback');
    await dispatch(getVisits(param));
  };

  // Simple refresh function for all visit types
  const refreshVisits = async () => {
    const param = {
      visitId: '',
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };
    await dispatch(getVisits(param));
  };

  // Add useEffect to sync feedback status when visits data changes
  useEffect(() => {
    if (currentVisit?.visit_details?.visit_info?.feedBackStatus !== undefined) {
      const feedbackStatus =
        currentVisit.visit_details.visit_info.feedBackStatus;
      dispatch(updateCurrentFeedbackStatus(feedbackStatus));
    } else {
      dispatch(updateCurrentFeedbackStatus(null));
    }
  }, [currentVisit, dispatch]);

  // Use visits in rendering

  const renderCard = () => {
    switch (selectedType) {
      case 'Upcoming':
        return (
          <UpcomingCard
            data={fullVisitsState?.visits?.visits?.upcoming || []}
            onPressUpcoming={(param: any) => {
              handleVisitPress(param?.visit, selectedType);
            }}
            refreshing={loading}
            onRefresh={refreshVisits}
          />
        );
      case 'Completed':
        return (
          <CompletedCard
            data={fullVisitsState?.visits?.visits?.completed || []}
            onPressUpcoming={(param: any) => {
              handleVisitPress(param?.visit, selectedType);
            }}
            onPressFeedback={(param: any) => {
              onPressfeedback(param);
            }}
            refreshing={loading}
            onRefresh={refreshVisits}
          />
        );
      case 'Cancelled':
        return (
          <CancelledCard
            data={fullVisitsState?.visits?.visits?.cancelled || []}
            onPressUpcoming={(param: any) => {
              handleVisitPress(param?.visit, selectedType);
            }}
            refreshing={loading}
            onRefresh={refreshVisits}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* <ScrollView contentContainerStyle={styles.scrollContent}> */}
      <View style={styles.scrollContent}>
        <BaseTextBold style={styles.heading}>Visits</BaseTextBold>

        <View style={styles.row}>
          {types.map((ele, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedType(ele)}
              style={[
                {flex: 1, alignItems: 'center'},
                selectedType === ele && styles.selectedTab,
              ]}>
              <BaseTextBold
                style={
                  [
                    styles.item,
                    selectedType === ele ? styles.active : null,
                  ] as any
                }>
                {ele}
              </BaseTextBold>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.cardContainer}>
          {loading ? renderTabShimmer() : renderCard()}
        </View>
      </View>
      <TouchableOpacity
        style={styles.scheduleButton}
        onPress={() => navigation.navigate('ScheduleForm')}>
        <BaseTextBold style={styles.scheduleButtonBaseText}>
          Schedule a visit
        </BaseTextBold>
      </TouchableOpacity>
      {/* </ScrollView> */}
    </View>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: hp('30'),
    },
    heading: {
      fontSize: RFValue(18),
      // marginBottom: 8,
      marginTop: -15,
      color: colors.text,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    row: {
      flexDirection: 'row',
      gap: 10,
      paddingBottom: 4,
      paddingTop: 15,
      justifyContent: 'space-between',
    },
    item: {
      fontSize: RFValue(14),
      paddingBottom: 8,
      paddingHorizontal: 4,
      color: GlobalStyles.colors.Grey,
      fontFamily: 'SF Pro',
      fontWeight: '700',
    },
    active: {
      color: colors.text5,
    },
    selectedTab: {
      borderBottomWidth: 3,
      borderBottomColor: colors.text5,
    },
    cardContainer: {
      marginTop: 20,
    },
    scheduledButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      borderRadius: 50,
      paddingVertical: 8,
      paddingHorizontal: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scheduleButtonBaseText: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    scheduleButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      position: 'absolute',
      bottom: 95,
      alignSelf: 'center',
      width: wp('100') - 32,
      paddingVertical: Platform.OS === 'ios' ? 15 : 10,
      borderRadius: 24,
      alignItems: 'center',
      zIndex: 1000,
    },
  });

export default VisitScreen;
