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

export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
  property_image_url?: string;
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

  const formatTime = (time: string) => {
    const date = new Date(`1970-01-01T${time}`);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "numeric",
      year: "numeric",
      weekday: "long",
    });
  };

  const renderItem = ({ item }: { item: VisitData }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPressUpcoming({ visit: item })}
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
              onLoad={() => console.log('Property image loaded successfully:', item.property_name)}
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
