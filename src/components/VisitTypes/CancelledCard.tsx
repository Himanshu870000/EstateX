import React, { useContext } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import { RFValue } from 'react-native-responsive-fontsize';
import EmptyList from '../../ReusableComponents/EmptyList';
import { ThemeContext } from '../../theme/ThemeProvider';

export type CancelledVisit = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
  cancelled_on?: string;
  visit_cancelled_date?: string;
  remarks?: string;
  cancelReason?: string;
};

type Props = {
  data: CancelledVisit[];
  onPressUpcoming: any;
  refreshing: boolean;
  onRefresh: () => void;
};

const CancelledCard: React.FC<Props> = ({
  data,
  onPressUpcoming,
  refreshing,
  onRefresh,
}) => {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList, 'CancelledDetails'>
    >();
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const formatDate = (dateStr: string) => {
    try {
      if (!dateStr || dateStr.trim() === '') {
        return 'N/A';
      }
      
      const date = new Date(dateStr);
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        console.warn('Invalid date format:', dateStr);
        return 'Invalid Date';
      }
      
      // Format as DD/MM/YYYY, Day
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      const weekday = date.toLocaleDateString("en-GB", { weekday: "long" });
      
      return `${day}/${month}/${year}, ${weekday}`;
    } catch (error) {
      console.error('Error formatting date:', error, 'for date:', dateStr);
      return 'N/A';
    }
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) {
      return 'N/A';
    }
    
    try {
      // Handle different time formats
      let date: Date;
      
      if (timeStr.includes('Z') || timeStr.includes('+')) {
        // This is a UTC time string, parse it directly
        date = new Date(timeStr);
      } else if (timeStr.includes('T')) {
        // This is already a full ISO string
        date = new Date(timeStr);
      } else {
        // This is a time-only string, assume it's local time
        date = new Date(`1970-01-01T${timeStr}`);
      }
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        // Try alternative parsing approaches
        try {
          // Try parsing as just time (HH:MM:SS)
          if (timeStr.includes(':')) {
            const timeParts = timeStr.split(':');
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

  // console.log("data --->", data)

  const renderItem = ({ item }: { item: CancelledVisit }) => (
    <>
      {console.log("item--->", item)}
  
      <TouchableOpacity
        onPress={() => onPressUpcoming({ visit: item })}
        activeOpacity={0.85}
        style={styles.touchable}
      >
        <Card style={styles.card}>
          {/* Top Row: Icon, Info, Arrow */}
          <View style={styles.topRow}>
            <View style={styles.iconCircle}>
              <Imagepath.LOCATION_SVG width={38} height={38} />
            </View>
            <View style={styles.infoSection}>
              <BaseTextBold style={styles.title}>
                {item.property_name}
              </BaseTextBold>
              <BaseText style={styles.subtitle} numberOfLines={1}>
                {item.address || 'No address provided'}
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
              <BaseTextBold style={styles.label}>Canceled On: </BaseTextBold>
              <BaseText style={styles.value}>
                {item.visit_cancelled_date ? formatDate(item.visit_cancelled_date) : '-'}
              </BaseText>
            </View>
            <View style={styles.detailRow}>
              <BaseTextBold style={styles.label}>Remarks: </BaseTextBold>
              <BaseText style={styles.value}>{item.cancelReason || item.remarks || '-'}</BaseText>
            </View>
          </View>
  
          {/* Status Pill */}
          <View style={styles.statusPillContainer}>
            <View style={styles.cancelledButton}>
              <BaseTextBold style={styles.cancelledButtonBaseText}>
                Cancelled
              </BaseTextBold>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    </>
  );
  

  return (
    <FlatList
      data={data || []}
      renderItem={renderItem}
      keyExtractor={(_, index) => index.toString()}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingBottom: 120,
        flexGrow: data.length === 0 ? 1 : 0,
      }}
      ListEmptyComponent={
        <EmptyList
          title="No Cancelled Visits"
          description="If a scheduled visit gets cancelled, it will be shown here for your reference."
          SvgIcon={Imagepath.CancelVisit}
        />
      }
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    />
  );
};

export default CancelledCard;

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
    marginBottom: Platform.OS === 'ios' ? 10 : -2,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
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
  cancelledButton: {
    backgroundColor: '#E53935',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 7,
    alignSelf: 'flex-start'
  },
  cancelledButtonBaseText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
