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
  const currentUser = useSelector((state: AppState) => state.user?.userInfo);
  const loading = useSelector((state: any) => state.user.loading);
  const navigation = useNavigation<NavigationProp>();


  useEffect(() => {
    getVisitData('');
    // if (!visits) {
    // }
  }, []);

  const onPressfeedback = async (params: any) => {
    const param = {
      visitId: params?.visit?.visit_id,
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };
    navigation.navigate('Feedback');
    await dispatch(getVisits(param))
  }
  const getVisitData = async (visitId: any, selectType: any = 1) => {
    const param = {
      visitId: visitId,
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };

    await dispatch(getVisits(param)).then(
      ()=>
      {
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
