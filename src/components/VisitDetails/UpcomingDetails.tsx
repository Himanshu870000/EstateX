import React, {useContext, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
  Platform,
} from 'react-native';
import BackButton from '../../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {useSelector} from 'react-redux';
import {ThemeContext} from '../../theme/ThemeProvider';




const UpcomingDetails: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Use the correct Redux state structure based on the JSON data
  const fullVisitsState = useSelector((state: any) => state.user.visits);
  const visit_details = fullVisitsState?.current_visit?.visit_details;
  


  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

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
      const weekday = d.toLocaleDateString("en-GB", { weekday: "long" });
      
      return `${day}/${month}/${year}, ${weekday}`;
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

  const onPressCancel = () => {
    // Use the current visit data directly
    if (visit_details) {
      const param: any = {
        visit_id: visit_details?.visit_info?.visit_id,
        property_name: visit_details?.property_name,
        type: visit_details?.unit_details?.type,
        address: visit_details?.address,
      };
      navigation.navigate('CancelVisit', param);
    }
  };

  const onPressReschedule = () => {
    // Use the current visit data directly
    if (visit_details) {
      const param: any = {
        visit_id: visit_details?.visit_info?.visit_id,
        property_name: visit_details?.property_name,
        type: visit_details?.unit_details?.type,
        address: visit_details?.address,
      };
      navigation.navigate('Reschedule', param);
    }
  };



  // Show loading or error state if data is not available
  if (!visit_details) {
    return (
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={[styles.scrollContainer, { justifyContent: 'center', alignItems: 'center' }]}>
          <BaseText>Loading visit details...</BaseText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View>
          <View style={styles.titleRow}>
            <BaseTextBold style={styles.title}>
              {visit_details?.property_name}
            </BaseTextBold>
            <TouchableOpacity
              onPress={() => {
                const lat = visit_details?.location?.latitude;
                const mapLink = visit_details?.location?.mapLink;
                if (mapLink) {
                  const url = `${mapLink}`;
                  Linking.openURL(url);
                }
              }}>
              <Image
                source={require('../../assets/SVGImages/Map/Map.png')}
                style={{width: 90, height: 90, bottom: -20}}
              />
            </TouchableOpacity>
          </View>
          <BaseText style={styles.bookingId}>
            Booking ID: {visit_details?.booking_id}
          </BaseText>
        </View>

        {/* First Card */}
        <Card>
          <View style={styles.cardContent}>
            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>{'Unit Number'}:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.unit_number || 'Not Available'}
                </BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>{'Type'}:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.type || 'Not Available'}
                </BaseText>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>{'Customer ID'}:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.customer_id || 'Not Available'}
                </BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>
                  {'Super Built-up Area'}:
                </BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.super_built_up_area || 'Not Available'}
                </BaseText>
              </View>
            </View>
          </View>
        </Card>

        {/* Visit Details Card */}
        <Card>
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
              <BaseTextBold style={styles.sectionTitle}>
                Visit Details
              </BaseTextBold>
              <View style={styles.upcomingButton}>
                <BaseTextBold style={styles.upcomingButtonBaseText}>
                  Scheduled
                </BaseTextBold>
              </View>
            </View>

            <View style={styles.centerRow}>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={styles.valueText}>
                  {formatDate(visit_details?.visit_info?.visit_date)}
                </BaseTextBold>
                <BaseTextBold style={styles.labelText}>Visit Date</BaseTextBold>
              </View>

              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={styles.valueText}>
                  {formatTime(visit_details?.visit_info?.visit_time)}
                </BaseTextBold>
                <BaseTextBold style={styles.labelText}>Visit Time</BaseTextBold>
              </View>
            </View>

            <View style={styles.centeredInnerCard}>
              <BaseTextBold style={styles.valueText}>
                {visit_details?.visit_info?.crm_person
                  ? visit_details?.visit_info?.crm_person
                  : '-'}
              </BaseTextBold>
              <BaseTextBold style={styles.labelText}>
                {'CRM-Handover Person'}
              </BaseTextBold>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Fixed Bottom Buttons */}
      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => onPressCancel()}>
          <BaseTextBold style={styles.cancelButtonBaseText}>
            Cancel Visit
          </BaseTextBold>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rescheduleButton}
          onPress={() => onPressReschedule()}>
          <BaseTextBold style={styles.rescheduleButtonBaseText}>
            Reschedule
          </BaseTextBold>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UpcomingDetails;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
    },
    scrollContainer: {
      padding: 16,
      marginTop: -5,
      paddingBottom: 120,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
      marginRight: 1,
      marginTop: Platform.OS === 'ios' ? 10 : 25,
    },
    title: {
      fontSize: RFValue(18),
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    bookingId: {
      fontSize: RFValue(12),
      marginBottom: 35,
      color: colors.text1,
      marginTop: -30,
    },
    cardContent: {
      padding: 8,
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
      fontWeight: '500',
      color: colors.text,
      marginTop: 6,
    },
    value: {
      fontSize: RFValue(12),
      fontWeight: '600',
      color: colors.text2,
      marginTop: 6,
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
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    upcomingButton: {
      backgroundColor: GlobalStyles.colors.Dark_Orange,
      paddingVertical: Platform.OS === 'android' ? 2 : 7,
      paddingHorizontal: 16,
      borderRadius: 50,
    },
    upcomingButtonBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(12),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    fixedButtonContainer: {
      position: 'absolute',
      bottom: 1,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
      backgroundColor: colors.background,
      padding: 16,
      borderTopWidth: 0.5,
      borderColor: '#ccc',
      elevation: 10,
    },
    rescheduleButton: {
      flex: 1,
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: 10,
      borderRadius: 50,
      alignItems: 'center',
    },
    rescheduleButtonBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    cancelButton: {
      flex: 1,
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: 10,
      borderRadius: 50,
      alignItems: 'center',
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderWidth: 1,
    },
    cancelButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(14),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    centerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 12,
    },
    fixedInnerCard: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      alignItems: 'center',
    },
    centeredInnerCard: {
      backgroundColor: colors.Light_Grey,
      borderRadius: 12,
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: 4,
    },
    valueText: {
      fontSize: RFValue(18),
      fontFamily: 'SF Pro',
      color: colors.text5,
      marginBottom: 4,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'bold',
    },
    labelText: {
      fontSize: RFValue(12),
      color: colors.text,
    },
  });
