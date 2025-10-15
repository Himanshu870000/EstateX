import React, {useState, useContext} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import EmptyList from '../../ReusableComponents/EmptyList';
import {useSelector} from 'react-redux';
import {ThemeContext} from '../../theme/ThemeProvider';

export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
  completed_date?: string;
  visit_id?: string;
  feedBackStatus?: boolean; // Added feedBackStatus to the type
};

const CompletedCard: React.FC<{
  data: VisitData[];
  onPressUpcoming: any;
  onPressFeedback: any;
  refreshing: boolean;
  onRefresh: () => void;
}> = ({data, onPressUpcoming, onPressFeedback, refreshing, onRefresh}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const formatTime = (time: string) => {
    if (!time) {
      return 'N/A';
    }

    try {
      // Handle different time formats
      let date: Date;

      if (time.includes('Z') || time.includes('+')) {
        // This is a UTC time string, parse it directly
        date = new Date(time);
      } else if (time.includes('T')) {
        // This is already a full ISO string
        date = new Date(time);
      } else {
        // This is a time-only string, assume it's local time
        date = new Date(`1970-01-01T${time}`);
      }

      // Check if the date is valid
      if (isNaN(date.getTime())) {
        // Try alternative parsing approaches
        try {
          // Try parsing as just time (HH:MM:SS)
          if (time.includes(':')) {
            const timeParts = time.split(':');
            if (timeParts.length >= 2) {
              const hours = parseInt(timeParts[0]);
              const minutes = parseInt(timeParts[1]);
              if (!isNaN(hours) && !isNaN(minutes)) {
                const ampm = hours >= 12 ? 'PM' : 'AM';
                const displayHours = hours % 12 || 12;
                const displayMinutes = minutes.toString().padStart(2, '0');
                const formattedTime = `${displayHours}:${displayMinutes} ${ampm}`;
                return formattedTime;
              }
            }
          }
        } catch (altError) {
          // Alternative parsing failed
        }

        return 'N/A';
      }

      // Format time in 12-hour format with AM/PM
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      const displayMinutes = minutes.toString().padStart(2, '0');
      const formattedTime = `${displayHours}:${displayMinutes} ${ampm}`;

      return formattedTime;
    } catch (error) {
      console.error('Error formatting time:', error);
      return 'N/A';
    }
  };

  const formatDate = (date: string) => {
    try {
      if (!date || date.trim() === '') {
        return 'N/A';
      }

      const d = new Date(date);

      // Check if the date is valid
      if (isNaN(d.getTime())) {
        console.warn('Invalid date format:', date);
        return 'Invalid Date';
      }

      // Format as DD/MM/YYYY, Day
      const day = d.getDate().toString().padStart(2, '0');
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const year = d.getFullYear();
      const weekday = d.toLocaleDateString('en-GB', {weekday: 'long'});

      return `${day}/${month}/${year}, ${weekday}`;
    } catch (error) {
      console.error('Error formatting date:', error, 'for date:', date);
      return 'N/A';
    }
  };

  const renderItem = ({item: ele}: {item: VisitData}) => {
    // console.log('🔍 CompletedCard - ele:', ele);
    // console.log('🔍 CompletedCard - ele keys:', Object.keys(ele));
    // console.log('🔍 CompletedCard - visit_CompletedDate:', ele.visit_CompletedDate);
    // console.log('🔍 CompletedCard - visit_completed_date:', ele.visit_completed_date);
    // console.log('🔍 CompletedCard - completed_date:', ele.completed_date);
    
    return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPressUpcoming({visit: ele})}
      style={styles.touchable}>
      <Card style={styles.card}>
        {/* Top Row: Icon, Info, Arrow */}
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <Imagepath.LOCATION_SVG width={38} height={38} />
          </View>
          <View style={styles.infoSection}>
            <BaseTextBold style={styles.title}>
              {ele.property_name}
            </BaseTextBold>
            <BaseText style={styles.subtitle} numberOfLines={1}>
              {ele.address || 'No address provided'}
            </BaseText>
          </View>
          <View style={styles.arrowSection}>
              { colors?.currentTheme=='light' ? <Imagepath.RIGHT_ARROW_SVG width={20} height={20} /> : <Imagepath.RIGHT_ARROW_WHITE_SVG width={20} height={20} /> }
            </View>
        </View>
        {/* Details */}
        <View style={styles.detailsSection}>
          <View style={styles.detailRow}>
            <BaseTextBold style={styles.label}>Visit Date: </BaseTextBold>
            <BaseText style={styles.value}>
              {formatDate(ele.visit_date)}
            </BaseText>
          </View>
          <View style={styles.detailRow}>
            <BaseTextBold style={styles.label}>Visit Time: </BaseTextBold>
            <BaseText style={styles.value}>
              {formatTime(ele.visit_time)}
            </BaseText>
          </View>
          <View style={styles.detailRow}>
            <BaseTextBold style={styles.label}>Completed Date: </BaseTextBold>
            <BaseText style={styles.value}>
              {formatDate(ele.visit_CompletedDate || ele.visit_completed_date || ele.completed_date)}
            </BaseText>
          </View>
          <View style={styles.detailRow}>
            <BaseTextBold style={styles.label}>
              CRM/Handover Person:{' '}
            </BaseTextBold>
            <BaseText style={styles.value}>{ele.crm_person}</BaseText>
          </View>
        </View>
        {/* Status Pill */}
        <View style={styles.statusPillContainer}>
          <View style={styles.completedButton}>
            <BaseTextBold style={styles.completedButtonText}>
              Completed
            </BaseTextBold>
          </View>
        </View>
        {/* Feedback Button */}
        <TouchableOpacity
          onPress={() => onPressFeedback({visit: ele})}
          style={[
            styles.feedbackButton,
            ele.feedBackStatus ? styles.viewFeedbackButton : null,
          ]}>
          <BaseTextBold
            style={
              ele.feedBackStatus
                ? styles.viewFeedbackButtonText
                : styles.feedbackButtonBaseText
            }>
            {ele.feedBackStatus ? 'View Feedback' : 'Give Feedback'}
          </BaseTextBold>
        </TouchableOpacity>
      </Card>
    </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={data || []}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      keyExtractor={(_, index) => index.toString()}
      contentContainerStyle={{
        paddingBottom: 120,
        flexGrow: 1,
      }}
      ListEmptyComponent={
        <EmptyList
          title="No Completed Visits Yet"
          description="Your completed site visits will appear here once you've visited any project."
          SvgIcon={Imagepath.CompletedVisit}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[GlobalStyles.colors.Dark_Blue]}
          tintColor={GlobalStyles.colors.Dark_Blue}
        />
      }
    />
  );
};

export default CompletedCard;

const style = (colors: any) =>
  StyleSheet.create({
    touchable: {
      marginBottom: 16,
    },
    card: {
      borderRadius: 16,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
      backgroundColor: colors.Visit_Card,
      padding: 20,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    iconCircle: {
      width: 28,
      height: 28,
      borderRadius: 24,
      // backgroundColor: '#1566D6',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 16,
    },
    infoSection: {
      flex: 1,
      justifyContent: 'center',
    },
    arrowSection: {
      marginLeft: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontSize: 18,
      color: colors.text,
      // marginBottom: 2,
    },
    subtitle: {
      fontSize: 14,
      color: colors.text2,
      marginBottom: 0,
    },
    detailsSection: {
      marginTop: 8,
      marginBottom: 8,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    label: {
      fontSize: 15,
      color: colors.text,
      fontWeight: 'bold',
    },
    value: {
      fontSize: 15,
      color: colors.text2,
      fontWeight: '400',
    },
    statusPillContainer: {
      alignItems: 'center',
      marginTop: 10,
    },
    completedButton: {
      backgroundColor: '#22B02E',
      borderRadius: 20,
      paddingHorizontal: 20,
      paddingVertical: 7,
      alignSelf: 'flex-start',
    },
    completedButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    feedbackButton: {
      marginTop: 18,
      alignSelf: 'center',
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderRadius: 24,
      paddingHorizontal: 100,
      paddingVertical: 15,
      backgroundColor: GlobalStyles.colors.White,
    },
    viewFeedbackButton: {
      borderColor: GlobalStyles.colors.Primary_Green,
      backgroundColor: GlobalStyles.colors.Primary_Green,
      width: '100%',
    },
    feedbackButtonBaseText: {
      color: '#003366',
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    viewFeedbackButtonText: {
      color: GlobalStyles.colors.White,
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },
  });
