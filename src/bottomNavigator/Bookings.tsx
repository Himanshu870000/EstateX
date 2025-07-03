import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import BookingCard from '../ReusableComponents/BookingCard';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BaseTextBold from '../components/Common/BaseTextBold';

const bookings = [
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
   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();


  return (
    <View style={styles.container}>
      <BaseTextBold style={styles.heading}>Bookings</BaseTextBold>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        {bookings.map((item) => (
          <BookingCard
            key={item.id}
            id={item.id}
            title={item.title}
            subtitle={item.subtitle}
            image={item.image}
            onPress={() =>
              navigation.navigate('BookingDetailsScreen', { bookingId: item.id })
            }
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
    marginBottom: 16,
  },
});

export default Bookings;
