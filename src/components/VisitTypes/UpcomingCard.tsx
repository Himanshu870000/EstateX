import React,{useContext} from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform
} from "react-native";
import Card from "../../ReusableComponents/Card";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import BaseTextBold from "../Common/BaseTextBold";
import BaseText from "../Common/BaseText";
import SmartImage from "../Common/SmartImage";
import EmptyList from "../../ReusableComponents/EmptyList";
import { ThemeContext } from '../../theme/ThemeProvider';
import { useSelector, useDispatch } from 'react-redux';
import { getVisits } from '../../redux/Slices/authSlice/thunk';
import { setCurrentVisit } from '../../redux/Slices/authSlice/authSlice';

export type VisitData = {
  visit_id: string;
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
  property_image_url?: string;
  feedBackStatus?: boolean;
  latitude?: string;
  longitude?: string;
};

const UpcomingCard: React.FC<{
  data: VisitData[];
  onPressUpcoming: (arg: { visit: VisitData }) => void;
  refreshing: boolean;
  onRefresh: () => void;
}> = ({ data, onPressUpcoming, refreshing, onRefresh }) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);
  
  // Redux hooks
  const dispatch = useDispatch<any>();
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  const fullVisitsState = useSelector((state: any) => state.user.visits);

  // Custom function to accurately set current visit data
  const handleVisitPress = async (visit: VisitData) => {
    try {
      // console.log('🔍 UpcomingCard - handleVisitPress called for visit:', visit);
      
      // First, fetch the complete visit details from API
      const param = {
        visitId: visit.visit_id,
        userEmail: currentUser?.customerData?.matchedUser?.Email,
      };
      
      // console.log('🔍 UpcomingCard - calling getVisits with params:', param);
      
      // Call the API to get complete visit details
      const response = await dispatch(getVisits(param)).unwrap();
      // console.log('🔍 UpcomingCard - getVisits API response:', response);
      
      // Get existing current visit data that might contain unit details
      const existingCurrentVisit = fullVisitsState?.current_visit;
      // console.log('🔍 UpcomingCard - existing current visit data:', existingCurrentVisit);
      
      // Check if the API response contains the current_visit data we need
      if (response?.current_visit?.visit_details) {
        // console.log('🔍 UpcomingCard - API response contains current_visit data, using it directly');
        
        // Use the complete data from the API response
        dispatch(setCurrentVisit(response.current_visit));
      } else {
        // console.log('🔍 UpcomingCard - API response missing current_visit data, creating fallback structure');
        
        // Create fallback structure if API doesn't have current_visit
        const currentVisitData = {
          visit_details: {
            visit_info: {
              visit_id: visit.visit_id,
              visit_time: visit.visit_time,
              visit_date: visit.visit_date,
              visit_completed_time: '',
              visit_completed_date: '',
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
            unit_details: response?.current_visit?.visit_details?.unit_details || 
                         existingCurrentVisit?.visit_details?.unit_details || {
                           unit_number: 'N/A',
                           type: 'N/A',
                           super_built_up_area: 'N/A',
                           customer_id: 'N/A',
                         },
            booking_id: response?.current_visit?.visit_details?.booking_id || 
                       existingCurrentVisit?.visit_details?.booking_id || 'N/A',
          }
        };
        
        dispatch(setCurrentVisit(currentVisitData));
      }
      
      // Call the original onPressUpcoming callback
      onPressUpcoming({ visit });
      
    } catch (error) {
      console.error('🔍 UpcomingCard - Error in handleVisitPress:', error);
      // Fallback: still call the original callback
      onPressUpcoming({ visit });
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

  const renderItem = ({ item }: { item: VisitData }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleVisitPress(item)}
        style={styles.touchable}
      >
        <Card style={styles.card}>
          {/* Property Image */}
          {item.property_image_url && (
            <View style={styles.propertyImageContainer}>
              <SmartImage
                source={item.property_image_url}
                style={styles.propertyImage}
                showLoader={true}
                useDataUrl={false}
                onLoad={() => {
                  // console.log('Property image loaded successfully:', item.property_name)
                }}
                onError={(error) => console.error('Property image failed to load:', item.property_name, error)}
              />
            </View>
          )}
          
          {/* Top Row: Icon, Info, Arrow */}
          <View style={styles.topRow}>
            <View style={styles.iconCircle}>
              <Imagepath.LOCATION_SVG width={38} height={38} />
            </View>
            <View style={styles.infoSection}>
              <BaseTextBold style={styles.title}>{item.property_name}</BaseTextBold>
              <BaseText style={styles.subtitle} numberOfLines={1}>
                {item.address || "No address provided"}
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
              <BaseText style={styles.value}>{formatDate(item.visit_date)}</BaseText>
            </View>
            <View style={styles.detailRow}>
              <BaseTextBold style={styles.label}>Visit Time: </BaseTextBold>
              <BaseText style={styles.value}>{formatTime(item.visit_time)}</BaseText>
            </View>
            <View style={styles.detailRow}>
              <BaseTextBold style={styles.label}>CRM/Handover Person: </BaseTextBold>
              <BaseText style={styles.value}>{item.crm_person}</BaseText>
            </View>
          </View>
          {/* Status Pill */}
          <View style={styles.statusPillContainer}>
            <View style={styles.statusPill}>
              <BaseTextBold style={styles.statusText}>Scheduled</BaseTextBold>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={data || []}
      renderItem={renderItem}
      keyExtractor={(_, index) => index.toString()}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      ListEmptyComponent={
        <EmptyList
          title="No Site Visits Scheduled"
          description="Schedule a visit to explore your preferred project locations in person."
          SvgIcon={Imagepath.UpcomingVisit}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      }
    />
  );
};

const style = (colors: any) => StyleSheet.create({
  touchable: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    backgroundColor: colors.Visit_Card,
    padding: 20,
  },
  propertyImageContainer: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  propertyImage: {
    width: '100%',
    height: '100%',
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
    marginBottom: 2,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  subtitle: {
    fontSize: 14,
    color: colors.text2,
    marginBottom: 0,
    marginTop:Platform.OS === 'ios' ? 10 : 0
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
    marginBottom:Platform.OS === 'ios' ? 10 : 0
  },
  value: {
    fontSize: 15,
    color: colors.text2,
    fontWeight: '400',
        marginBottom:Platform.OS === 'ios' ? 10 : 0
  },
  statusPillContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  statusPill: {
    backgroundColor: '#FF9800',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 7,
    alignSelf: 'flex-start'
  },
  statusText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default UpcomingCard;
