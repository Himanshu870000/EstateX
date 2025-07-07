import {useNavigation} from '@react-navigation/native';
import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  AppState,
  ListRenderItem,
} from 'react-native';
import BookingCard from '../ReusableComponents/BookingCard';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import {useDispatch, useSelector} from 'react-redux';
import {getBookingList} from '../redux/Slices/authSlice/thunk';
import BaseTextBold from '../components/Common/BaseTextBold';

const Bookings = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const {userInfo, bookingData} = useSelector((state: AppState) => state?.user);

  useEffect(() => {
    getBookings({details: false, booking_id: ''});
  }, []);

  const getBookings = ({details, booking_id}: any) => {
    dispatch(
      getBookingList({
        userEmail: userInfo?.customerData?.matchedUser?.Email,
      }),
    )
      .unwrap()
      .then((response: any) => {
        if (details) {
          navigation.navigate('BookingDetailsScreen', {
            booking_id: booking_id,
          });
        }
      })
      .catch((error: any) => {
        console.error('Error fetching user info:', error);
      });
  };

  const onPressBooking = (item: any) => {
    getBookings({details: true, booking_id: item.booking_id});
  };

  const renderItem: ListRenderItem<any> = ({item, index}) => (
    <View>
      <BookingCard
        key={`bookings${index}`}
        id={item.id}
        title={item.banner_Heading}
        subtitle={item.title}
        image={item.image_url}
        onPress={() => onPressBooking(item)}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={bookingData?.bookings || []}
        renderItem={renderItem}
        keyExtractor={(item, index) => `bookings-${item.id}-${index}`}
        contentContainerStyle={{paddingBottom: 80}}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <BaseTextBold style={styles.heading}>Bookings</BaseTextBold>
        }
      />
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
});

export default Bookings;
