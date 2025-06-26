import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import BookingCard from '../../ReusableComponents/BookingCard';
import BackButton from '../../ReusableComponents/BackButton';

const units = [
  {
    id: '1',
    title: 'Ramky One Odyssey',
    subtitle: 'Unit Number: \n801, Block A',
    image: require('../../assets/building.png'), 
  },
  {
    id: '2',
    title: 'Ramky One Orion',
    subtitle: 'Unit Number: \n201, Block A',
    image: require('../../assets/building.png'),
  },
];


const UnitDetailList = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <Text style={styles.heading}>Unit Details</Text>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        {units.map((item) => (
          <BookingCard
            key={item.id}
            id={item.id}
            title={item.title}
            subtitle={item.subtitle}
            image={item.image}
            onPress={() =>
              navigation.navigate('UnitDetailScreen', { bookingId: item.id })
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
    fontWeight: '700',
    color: '#212121',
    marginBottom: 16,
    marginTop:60
  },
});

export default UnitDetailList;
