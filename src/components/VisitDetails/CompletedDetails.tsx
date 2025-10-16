import React, {useContext} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {useSelector} from 'react-redux';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import {RFValue} from 'react-native-responsive-fontsize';
import {openLocation} from '../../Utils/Helper';
import {ThemeContext} from '../../theme/ThemeProvider';

const CompletedDetails: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const visit_details = useSelector(
    (state: any) => state.user.visits?.current_visit?.visit_details,
  );
  const visits = useSelector((state: any) => state.user.visits);
  const currentFeedbackStatus = useSelector(
    (state: any) => state.user.currentFeedbackStatus,
  );
  // console.log('🔍 CompletedDetails - visit_details:', JSON.stringify(visit_details, null, 2));
  // console.log('🔍 CompletedDetails - visit_details.visit_info:', JSON.stringify(visit_details?.visit_info, null, 2));
  // console.log('🔍 CompletedDetails - visit_details.visit_info keys:', visit_details?.visit_info ? Object.keys(visit_details.visit_info) : 'No visit_info');
  // console.log('🔍 CompletedDetails - visit_completed_date:', visit_details?.visit_info?.visit_completed_date);
  // console.log('🔍 CompletedDetails - visit_completed_time:', visit_details?.visit_info?.visit_completed_time);
  // console.log('🔍 CompletedDetails - completed_date:', visit_details?.visit_info?.completed_date);
  // console.log('🔍 CompletedDetails - completed_time:', visit_details?.visit_info?.completed_time);
  // console.log('🔍 CompletedDetails - visit_date:', visit_details?.visit_info?.visit_date);
  // console.log('🔍 CompletedDetails - visit_time:', visit_details?.visit_info?.visit_time);
  // console.log(
  //   '🔍 CompletedDetails - currentFeedbackStatus from Redux:',
  //   currentFeedbackStatus,
  // );

  // Use feedBackStatus directly from current_visit instead of Redux state
  const feedbackStatus = visit_details?.visit_info?.feedBackStatus ?? false;
  // console.log(
  //   '🔍 CompletedDetails - feedBackStatus from current_visit:',
  //   feedbackStatus,
  // );

  // Remove hasFeedback and related logic
  // Use feedBackStatus from visit_details directly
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

      // Format as DD/MM/YYYY
      const day = d.getDate().toString().padStart(2, '0');
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const year = d.getFullYear();

      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', error, 'for date:', date);
      return 'N/A';
    }
  };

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
  const GradientText = ({text}: {text: string}) => (
    <MaskedView
      maskElement={
        <BaseText style={{fontSize: RFValue(16), fontWeight: 'bold'}}>
          {text}
        </BaseText>
      }>
      <LinearGradient
        colors={['#161324', '#1C144F', '#3426AD']}
        start={{x: 1, y: 2}}
        end={{x: 1, y: 0}}>
        <BaseText
          style={{fontSize: RFValue(18), fontWeight: '400', opacity: 0}}>
          {text}
        </BaseText>
      </LinearGradient>
    </MaskedView>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={styles.titleRow}>
          <BaseTextBold style={styles.title}>
            {visit_details?.property_name}
          </BaseTextBold>
          <TouchableOpacity
            onPress={() => {
              const mapLink = visit_details?.location?.mapLink;
              if (mapLink) {
                Linking.openURL(mapLink);
              }
            }}>
            <Image
              source={require('../../assets/SVGImages/Map/Map.png')}
              style={{width: 90, height: 90, bottom: -30}}
            />
          </TouchableOpacity>
        </View>
        <BaseText style={styles.bookingId}>
          Booking ID: {visit_details?.booking_id}
        </BaseText>

        <Card>
          <View style={styles.cardContent}>
            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>Unit Number:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.unit_number}
                </BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>Type:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.type}
                </BaseText>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>Customer ID:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.customer_id}
                </BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>Super Built-up Area:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.super_built_up_area}
                </BaseText>
              </View>
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
              <BaseTextBold style={styles.sectionTitle}>
                Visit Details
              </BaseTextBold>
              <View style={styles.completedBadge}>
                <BaseTextBold style={styles.completedBaseText}>
                  Completed
                </BaseTextBold>
              </View>
            </View>

            <View style={styles.centerRow}>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold
                  style={{...styles.value, ...styles.centeredValue}}>
                  {formatDate(visit_details?.visit_info?.visit_date)}
                </BaseTextBold>
                <BaseText style={{...styles.label, ...styles.centeredLabel}}>
                  Visit Date
                </BaseText>
              </View>

              <View style={styles.fixedInnerCard}>
                <BaseTextBold
                  style={{...styles.value, ...styles.centeredValue}}>
                  {formatTime(visit_details?.visit_info?.visit_time)}
                </BaseTextBold>
                <BaseText style={{...styles.label, ...styles.centeredLabel}}>
                  Visit Time
                </BaseText>
              </View>
            </View>

            <View style={styles.centerRow}>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold
                  style={{...styles.value, ...styles.centeredValue}}>
                  {formatDate(visit_details?.visit_info?.visit_completed_date || visit_details?.visit_info?.completed_date)}
                </BaseTextBold>
                <BaseText style={{...styles.label, ...styles.centeredLabel}}>
                  Visit Completed Date
                </BaseText>
              </View>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold
                  style={{...styles.value, ...styles.centeredValue}}>
                  {formatTime(visit_details?.visit_info?.visit_completed_time || visit_details?.visit_info?.completed_time)}
                </BaseTextBold>
                <BaseText style={{...styles.label, ...styles.centeredLabel}}>
                  Visit Completed Time
                </BaseText>
              </View>
            </View>

            <View style={styles.centeredInnerCard}>
              <BaseTextBold style={{...styles.value, ...styles.centeredValue}}>
                {visit_details?.visit_info?.crm_person || '-'}
              </BaseTextBold>
              <BaseText style={{...styles.label, ...styles.centeredLabel}}>
                CRM-Handover Person
              </BaseText>
            </View>

            {visit_details?.visit_info?.visitCompletedComment ? (
              <View style={[styles.centeredInnerCard, {marginTop: 20}]}>
                <BaseTextBold
                  style={{...styles.value, ...styles.centeredValue}}>
                  {visit_details?.visit_info?.visitCompletedComment}
                </BaseTextBold>
                <BaseText style={{...styles.label, ...styles.centeredLabel}}>
                  Feedback
                </BaseText>
              </View>
            ) : null}
          </View>
        </Card>
      </ScrollView>

      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Feedback')}
          style={[
            styles.feedbackButton,
            feedbackStatus ? styles.viewFeedbackButton : null,
          ]}>
          <BaseTextBold style={styles.feedbackButtonText}>
            {feedbackStatus ? 'View Feedback' : 'Give Feedback'}
          </BaseTextBold>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CompletedDetails;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
    },
    scrollContainer: {
      padding: 16,
      marginTop: -5,
      paddingBottom: 100,
    },
    title: {
      fontSize: RFValue(18),
      marginBottom: 15,
      color: colors.text,
      marginTop: 40,
    },
    fixedButtonContainer: {
      position: 'absolute',
      flex: 1,
      bottom: 1,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 12,
      backgroundColor: colors.background,
      padding: 16,
      borderTopWidth: 0.5,
      borderColor: GlobalStyles.colors.Dark_Grey,
      elevation: 10,
      alignItems: 'center',
    },
    bookingId: {
      fontSize: RFValue(11),
      marginBottom: 30,
      color: colors.text1,
      marginTop: -20,
    },
    cardContent: {
      padding: 8,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginRight: 1,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    column: {
      width: '48%',
    },
    label: {
      fontSize: RFValue(12),
      color: colors.text,
    },
    value: {
      fontSize: RFValue(12),
      color: colors.text2,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: RFValue(14),
      color: colors.text,
    },
    completedBadge: {
      backgroundColor: GlobalStyles.colors.Primary_Green,
      paddingVertical: 2,
      paddingHorizontal: 16,
      borderRadius: 50,
    },
    completedBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(12),
    },
    centerRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 16,
      marginBottom: 16,
    },
    fixedInnerCard: {
      width: '48%',
      backgroundColor: colors.Light_Grey,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    centeredInnerCard: {
      backgroundColor: colors.Light_Grey,
      padding: 16,
      borderRadius: 8,
      alignItems: 'center',
    },
    centeredValue: {
      color: colors.text5,
      fontSize: RFValue(12),
    },
    centeredLabel: {
      fontWeight: 'normal',
      fontSize: RFValue(12),
      textAlign: 'center',
    },
    feedbackButton: {
      alignSelf: 'center',
      paddingVertical: 10,
      alignItems: 'center',
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      borderRadius: 50,
      paddingHorizontal: 60,
    },
    viewFeedbackButton: {
      backgroundColor: GlobalStyles.colors.Primary_Green,
      alignSelf: 'center',
    },
    feedbackButtonText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
    },
  });
