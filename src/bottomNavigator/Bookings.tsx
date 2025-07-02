import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  AppState,
} from 'react-native';
import BookingCard from '../ReusableComponents/BookingCard';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import { useDispatch, useSelector } from 'react-redux';
import { getBookingList } from '../redux/Slices/authSlice/thunk';

const bookingss = [
  {
    id: '1',
    title: 'Ramky One Odyssey',
    subtitle: '2 BHK, Flat',
    image: require('../assets/building.png'),
  },
  {
    id: '2',
    title: 'Ramky One Orion',
    subtitle: '2 BHK, Flat',
    image: require('../assets/building.png'),
  },
];

const Bookings = () => {
   const navigation:any = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
   const [bookings, setBookings]=useState<any>([])
   const dispatch:any = useDispatch()
    const currentUser = useSelector((state: AppState) => state.user?.userInfo);
   
    // console.log(currentUser?.customerData?.matchedUser?.Email);
    
   useEffect(()=>{
    getBookings({details:false,booking_id:""})
   },[])

     const getBookings = ({details,booking_id}:any) => {
      console.log(details,booking_id);
      
       dispatch(getBookingList({userEmail:currentUser?.customerData?.matchedUser?.Email,bookingId:booking_id}))
         .unwrap()
         .then((response:any) => {
           console.log('response---->', response);
          if(details){
            navigation.navigate('BookingDetailsScreen', { booking_id: booking_id,booking_data:response?.booking_data })
          }
          else
            setBookings(response)
         })
         .catch((error:any) => {
           console.error('Error fetching user info:', error);
         });
     };
     const onPressBooking=(item:any)=>{
      getBookings({details:true,booking_id: item.booking_id})
      // 
     }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Bookings</Text>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {bookings?.bookings?.map((item:any,index:number) => (
          <BookingCard
            key={`bookings${index}`}
            id={item.id}
            title={item.banner_Heading}
            subtitle={item.description}
            image={item.image_url}
            onPress={() => onPressBooking(item) }
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 16,
  },
});

export default Bookings;
