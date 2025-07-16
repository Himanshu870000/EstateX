import React, {useEffect, useState} from 'react';
import {View, StyleSheet, FlatList, ListRenderItem} from 'react-native';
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

const Bookings = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const {userInfo, bookingData} = useSelector((state: any) => state?.user);

  const [loading, setLoading] = useState(true);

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
          });
        }
      })
      .catch((error: any) => {
        console.error('Error fetching bookings:', error);
        setLoading(false);
      });
  };

  const onPressBooking = (item: any) => {
    fetchBookings({details: true, booking_id: item.booking_id});
  };

  const renderItem: ListRenderItem<any> = ({item, index}) => (
    <BookingCard
      id={item.id}
      title={item.banner_Heading}
      subtitle={item.title}
      image={item.image_url}
      onPress={() => onPressBooking(item)}
    />
  );

  const renderShimmer = () => (
    <View>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={styles.shimmer}
          shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
        />
      ))}
    </View>
  );

  const renderEmptyComponent = () => {
    return (
      <View style={styles.emptyContainer}>
        <EmptyList
                title="No Confirmed Projects Yet"
                description="Once you’ve booked and confirmed a project, it will show up here."
                SvgIcon={Imagepath.BOOKING_EMPTY_SCREEN}
              />
        {/* <Imagepath.BOOKING_EMPTY_SCREEN />
        <BaseTextBold style={styles.emptyText}>No Bookings Yet</BaseTextBold>
        <BaseText>
          All your booked properties will appear here once you confirm a unit.
        </BaseText> */}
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
          data={ bookingData?.bookings || []}
          renderItem={renderItem}
          keyExtractor={(item, index) => `bookings-${item.id}-${index}`}
          contentContainerStyle={{paddingBottom: 80}}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <BaseTextBold style={styles.heading}>Bookings</BaseTextBold>
          }
          ListEmptyComponent={renderEmptyComponent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
    paddingTop: 10,
  },
  heading: {
    fontSize: 18,
    color: '#212121',
    marginLeft: '6%',
    marginBottom: 10,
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
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 6,
  },
});

export default Bookings;
