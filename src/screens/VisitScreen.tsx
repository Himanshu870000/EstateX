import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  AppState,
} from 'react-native';
import UpcomingCard from '../components/VisitTypes/UpcomingCard';
import CompletedCard from '../components/VisitTypes/CompletedCard';
import CancelledCard from '../components/VisitTypes/CancelledCard';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/type';
import { useSelector } from 'react-redux';
import { useAppDispatch } from './SplashScreen';
import { getVisits } from '../redux/Slices/authSlice/thunk';
import { updateCurrentFeedbackStatus, setCurrentVisit } from '../redux/Slices/authSlice/authSlice';
import BaseTextBold from '../components/Common/BaseTextBold';
import { RFValue } from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';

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
  const visits = useSelector((state: any) => state.user.visits?.visits?.visits);
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  const loading = useSelector((state: any) => state.user.loading);
  const currentVisit = useSelector((state: any) => state.user.visits?.current_visit);
  const navigation = useNavigation<NavigationProp>();


  useEffect(() => {
    getVisitData('');
    // if (!visits) {
    // }
  }, []);

  const onPressfeedback = async (params: any) => {
    console.log('🔍 VisitScreen - onPressfeedback called with params:', params);
    console.log('🔍 VisitScreen - visit object:', params?.visit);
    
    const param = {
      visitId: params?.visit?.visit_id,
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };
    
    // Set current visit for feedback
    if (params?.visit) {
      console.log('🔍 VisitScreen - setting current visit for feedback:', params.visit);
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
          },
          property_name: params.visit.property_name,
          location: {
            latitude: params.visit.latitude || '12.9716',
            longitude: params.visit.longitude || '77.5946',
          },
          unit_details: {
            unit_number: params.visit.unit_number || '7B-203',
            type: params.visit.type || '3BHK',
            super_built_up_area: params.visit.super_built_up_area || '1300 sq.ft.',
            customer_id: params.visit.customer_id || null,
          },
          booking_id: params.visit.booking_id || 'a1GIn000000jY5EMAU',
        }
      };
      dispatch(setCurrentVisit(currentVisitData));
    }
    
    // Set feedback status based on the visit's feedBackStatus
    const feedbackStatus = params?.visit?.feedBackStatus ?? false;
    console.log('🔍 VisitScreen - visit feedBackStatus:', params?.visit?.feedBackStatus);
    console.log('🔍 VisitScreen - setting feedbackStatus to:', feedbackStatus);
    console.log('🔍 VisitScreen - visit_id being used:', params?.visit?.visit_id);
    
    // Update Redux state with the correct feedback status
    dispatch(updateCurrentFeedbackStatus(feedbackStatus));
    
    navigation.navigate('Feedback');
    await dispatch(getVisits(param))
  }
  const getVisitData = async (visitId: any, selectType: any = 1) => {
    console.log('🔍 VisitScreen - getVisitData called:', { visitId, selectType });
    
    const param = {
      visitId: visitId,
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };

    await dispatch(getVisits(param)).then(
      ()=>
      {
        // Set current visit based on the selected visit type and ID
        if (selectType === 'Completed' && visits?.completed) {
          const selectedVisit = visits.completed.find((v: any) => v.visit_id === visitId);
          if (selectedVisit) {
            console.log('🔍 VisitScreen - setting current visit for completed visit:', selectedVisit);
            // Create the current_visit structure using the selected visit data
            const currentVisitData = {
              visit_details: {
                visit_info: {
                  visit_id: selectedVisit.visit_id,
                  visit_time: selectedVisit.visit_time,
                  visit_date: selectedVisit.visit_date,
                  visit_completed_time: selectedVisit.visit_time,
                  visit_completed_date: selectedVisit.visit_date,
                  status: selectedVisit.status,
                  crm_person: selectedVisit.crm_person,
                },
                property_name: selectedVisit.property_name,
                location: {
                  latitude: selectedVisit.latitude || '12.9716',
                  longitude: selectedVisit.longitude || '77.5946',
                },
                unit_details: {
                  unit_number: selectedVisit.unit_number || '7B-203',
                  type: selectedVisit.type || '3BHK',
                  super_built_up_area: selectedVisit.super_built_up_area || '1300 sq.ft.',
                  customer_id: selectedVisit.customer_id || null,
                },
                booking_id: selectedVisit.booking_id || 'a1GIn000000jY5EMAU',
              }
            };
            dispatch(setCurrentVisit(currentVisitData));
          }
        }

        if (selectType == 'Upcoming' && visits) {
      navigation.navigate('UpcomingDetails');
    } else if (selectType == 'Completed' && visits) {
      navigation.navigate('CompletedDetails');
    } else if (selectType == 'Cancelled' && visits) {
      navigation.navigate('CancelledDetails');
    }
      }
    )
  };

  // Add useEffect to sync feedback status when visits data changes
  useEffect(() => {
    console.log('🔍 VisitScreen - useEffect triggered for feedback status sync');
    console.log('🔍 VisitScreen - visits data:', visits);
    console.log('🔍 VisitScreen - currentVisit:', currentVisit);

    if (visits?.completed && visits.completed.length > 0 && currentVisit) {
      // Get the current visit ID from the current_visit data
      const currentVisitId = currentVisit?.visit_details?.visit_info?.visit_id;
      console.log('🔍 VisitScreen - currentVisitId:', currentVisitId);

      if (currentVisitId) {
        const completedVisits = visits.completed;
        console.log('🔍 VisitScreen - completedVisits:', completedVisits);

        const matchedVisit = completedVisits.find((v: any) => v.visit_id === currentVisitId);
        console.log('🔍 VisitScreen - matchedVisit:', matchedVisit);

        if (matchedVisit) {
          const feedbackStatus = matchedVisit.feedBackStatus ?? false;
          console.log('🔍 VisitScreen - setting feedbackStatus:', feedbackStatus);
          dispatch(updateCurrentFeedbackStatus(feedbackStatus));
        } else {
          console.log('🔍 VisitScreen - no matching visit found, setting feedbackStatus to false');
          dispatch(updateCurrentFeedbackStatus(false));
        }
      } else {
        console.log('🔍 VisitScreen - no currentVisitId, setting feedbackStatus to null');
        dispatch(updateCurrentFeedbackStatus(null));
      }
    } else {
      console.log('🔍 VisitScreen - no completed visits or currentVisit, setting feedbackStatus to null');
      dispatch(updateCurrentFeedbackStatus(null));
    }
  }, [visits, currentVisit, dispatch]);

  // Use visits in rendering

  const renderCard = () => {
    switch (selectedType) {
      case 'Upcoming':
        return (
          <UpcomingCard
            data={visits?.upcoming || []}
            onPressUpcoming={(param: any) =>
              getVisitData(param?.visit?.visit_id, selectedType)
            }
            refreshing={loading}
            onRefresh={()=>getVisitData('')}
          />
        );
      case 'Completed':
        return (
          <CompletedCard
            data={visits?.completed || []}
            onPressUpcoming={(param: any) =>
              getVisitData(param?.visit?.visit_id, selectedType)
            }
            onPressFeedback={(param: any) => {
              onPressfeedback(param)
            }}
            refreshing={loading}
            onRefresh={()=>getVisitData('')}
          />
        );
      case 'Cancelled':
        return (
          <CancelledCard
            data={visits?.cancelled || []}
            onPressUpcoming={(param: any) =>
              getVisitData(param?.visit?.visit_id, selectedType)
            }
            refreshing={loading}
            onRefresh={()=>getVisitData('')}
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
                { flex: 1, alignItems: 'center' },
                selectedType === ele && styles.selectedTab,
              ]}>
              <BaseTextBold
                style={[styles.item, selectedType === ele ? styles.active : null] as any}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  scrollContent: {
    padding: 16,
    marginBottom: hp('30'),
  },
  heading: {
    fontSize: RFValue(18),
    marginBottom: 8,
    marginTop: 20,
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
    color: GlobalStyles.colors.Dark_Blue,
  },
  selectedTab: {
    borderBottomWidth: 3,
    borderBottomColor: GlobalStyles.colors.Dark_Blue,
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
  },
  scheduleButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    width: wp('100') - 32,
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: 'center',
    zIndex:1000
  },
});

export default VisitScreen;
