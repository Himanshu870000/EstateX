import React, {useContext, useEffect, useState, useCallback} from 'react';
import {View, StyleSheet, FlatList, ListRenderItem, Platform, RefreshControl} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

import BookingCard from '../ReusableComponents/BookingCard';
import {RootStackParamList} from '../navigation/type';
import {getBookingList} from '../redux/Slices/authSlice/thunk';
import BaseTextBold from '../components/Common/BaseTextBold';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import EmptyList from '../ReusableComponents/EmptyList';
import {RFValue} from 'react-native-responsive-fontsize';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { ThemeContext } from '../theme/ThemeProvider';

const Bookings = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const {userInfo, bookingData} = useSelector((state: any) => state?.user);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);


  useEffect(() => {
    fetchBookings({details: false});
  }, [userInfo]);

  const fetchBookings = ({
    details,
    booking_id = '',
  }: {
    details: boolean;
    booking_id?: string;
  }) => {
    setLoading(true);
    dispatch(
      getBookingList({
        userEmail: userInfo?.customerData?.matchedUser?.Email,
      }),
    )
      .unwrap()
      .then(() => {
        setLoading(false);
        if (details && booking_id) {
          navigation.navigate('BookingDetailsScreen', {
            booking_id,
            item: bookingData?.bookings?.find((booking: any) => booking.booking_id === booking_id)
          });
        }
      })
      .catch((error: any) => {
        console.error('Error fetching bookings:', error);
        setLoading(false);
      });
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBookings({details: false});
    setRefreshing(false);
  }, []);

  const onPressBooking = (item: any) => {
    fetchBookings({details: true, booking_id: item.booking_id});
  };

  const renderItem: ListRenderItem<any> = ({item, index}) => {
    // Debug: Log the item to see available fields
    console.log('🔍 Booking item data:', item);
    console.log('🔍 Available keys:', Object.keys(item));
    
    // Try multiple possible locations for unit number and block
    const unitNumber = 
      item.unit_number || 
      item.unitNumber || 
      item.booking_details?.unit_number ||
      item.booking_data?.booking_details?.unit_number ||
      'N/A';
      
    const block = 
      item.tower_block_villa || 
      item.block || 
      item.tower || 
      item.Tower ||
      item.booking_details?.tower_block_villa ||
      item.booking_data?.booking_details?.tower_block_villa ||
      '';
    
    // Try multiple possible locations for apartment type
    const apartmentType = 
      item.unit_type || 
      item.unitType || 
      item.flat_or_villa ||
      item.type ||
      item.apartment_type ||
      item.booking_details?.unit_type ||
      item.booking_details?.flat_or_villa ||
      item.booking_data?.booking_details?.unit_type ||
      item.booking_data?.booking_details?.flat_or_villa ||
      '';
    
    console.log('🔍 Unit number:', unitNumber);
    console.log('🔍 Block:', block);
    console.log('🔍 Apartment type:', apartmentType);
    console.log('🔍 item.title:', item.title);
    
    // Build subtitle with apartment type, unit number, and block
    let subtitleParts = [];
    
    if (apartmentType && apartmentType !== 'N/A' && apartmentType !== '') {
      subtitleParts.push(apartmentType);
    }
    
    if (unitNumber && unitNumber !== 'N/A') {
      subtitleParts.push(`Unit No: ${unitNumber}`);
    }
    
    if (block && block !== 'N/A' && block !== '') {
      subtitleParts.push(`Block: ${block}`);
    }
    
    let subtitle = subtitleParts.length > 0 
      ? subtitleParts.join(' | ') 
      : item.title || '';

    return (
      <BookingCard
        id={item.id}
        title={item.banner_Heading}
        subtitle={subtitle}
        image={{uri:item.image_url}}
        onPress={() => onPressBooking(item)}
      />
    );
  };

  const renderShimmer = () => (
    <View>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={styles.shimmer}
          shimmerColors={[GlobalStyles.colors.ShimmerColor,
             GlobalStyles.colors.Half_White, 
             GlobalStyles.colors.ShimmerColor]}
        />
      ))}
    </View>
  );

  const renderEmptyComponent = () => {
    return (
      <View style={styles.emptyContainer}>
        <EmptyList
          title="No Bookings Yet"
          description="All your booked properties will appear here once you confirm a unit."
          SvgIcon={Imagepath.BOOKING_EMPTY_SCREEN}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <>
          <BaseTextBold style={styles.heading}>Bookings</BaseTextBold>
          {renderShimmer()}
        </>
      ) : (
        <FlatList
          data={bookingData?.bookings || []}
          renderItem={renderItem}
          keyExtractor={(item, index) => `bookings-${item.id}-${index}`}
          contentContainerStyle={{paddingBottom: 80}}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[GlobalStyles.colors.Dark_Blue]}
              tintColor={GlobalStyles.colors.Dark_Blue}
            />
          }
          ListHeaderComponent={
            <BaseTextBold style={styles.heading}>Bookings</BaseTextBold>
          }
          ListEmptyComponent={renderEmptyComponent}
        />
      )}
    </View>
  );
};

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
    paddingTop: 10,
  },
  heading: {
    fontSize: RFValue(18),
    color: colors.text1,
    marginLeft: '3%',
    marginTop: -5,
    marginBottom: 10,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  shimmer: {
    marginHorizontal: 20,
    marginBottom: 16,
    height: 200,
    borderRadius: 8,
    width: '90%',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
});

export default Bookings;
