import React, {useEffect, useState} from 'react';
import {View, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import UpcomingCard from '../components/VisitTypes/UpcomingCard';
import CompletedCard from '../components/VisitTypes/CompletedCard';
import CancelledCard from '../components/VisitTypes/CancelledCard';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';
import type {RootStackParamList} from '../navigation/type';
import {useDispatch} from 'react-redux';
import {getVisits} from '../redux/Slices/authSlice/thunk';

import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';

const types = ['Upcoming', 'Completed', 'Cancelled'] as const;
type VisitType = (typeof types)[number];

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'VisitScreen'
>;

const VisitScreen: React.FC = () => {
  const [selectedType, setSelectedType] = useState<VisitType>('Upcoming');
  const [visits, setVisits] = useState<any>([]);
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();

  useEffect(() => {
    fetchVisits();
  }, []);

  const fetchVisits = () => {
    dispatch(getVisits())
      .unwrap()
      .then(response => {
        console.log('Fetched FAQs -->', response);
        if (response?.visits?.visits) {
          setVisits(response.visits.visits);
        }
      })
      .catch(error => {
        console.error('Error fetching FAQs:', error);
      });
  };

  const renderCard = () => {
    switch (selectedType) {
      case 'Upcoming':
        return <UpcomingCard data={visits.upcoming || []} onPressUpcoming={(param:any)=>{ navigation.navigate("UpcomingDetails", param)}}
         />;
      case 'Completed':
        return <CompletedCard data={visits.completed || []} />;
      case 'Cancelled':
        return <CancelledCard data={visits.cancelled || []} />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <BaseTextBold style={styles.heading}>Visits</BaseTextBold>

        <View style={styles.row}>
          {types.map((ele, index) => (
            <TouchableOpacity key={index} onPress={() => setSelectedType(ele)}>
              <BaseTextBold
                style={[styles.item, selectedType === ele && styles.active]}>
                {ele}
              </BaseTextBold>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.cardContainer}>{renderCard()}</View>
      </ScrollView>

      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity
          style={styles.scheduledButton}
          onPress={() => navigation.navigate('ScheduleForm')}>
          <BaseTextBold style={styles.scheduleButtonBaseText}>
            Schedule a visit
          </BaseTextBold>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 100,
  },
  heading: {
    fontSize: 20,
    marginBottom: 8,
    marginTop: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 20,
    paddingBottom: 4,
    left: 10,
  },
  item: {
    fontSize: 16,
    paddingBottom: 6,
    paddingHorizontal: 8,
    color: GlobalStyles.colors.Grey,
  },
  active: {
    borderBottomWidth: 3,
    borderBottomColor: GlobalStyles.colors.Dark_Blue,
    color: GlobalStyles.colors.Dark_Blue,
  },
  cardContainer: {
    marginTop: 20,
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
  },
  scheduledButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    borderRadius: 50,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleButtonBaseText: {
    fontSize: 16,
    color: GlobalStyles.colors.White,
    textAlign: 'center',
  },
});

export default VisitScreen;
