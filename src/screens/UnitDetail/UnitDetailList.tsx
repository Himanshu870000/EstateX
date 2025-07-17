import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import BookingCard from '../../ReusableComponents/BookingCard';
import BackButton from '../../ReusableComponents/BackButton';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import EmptyList from '../../ReusableComponents/EmptyList';
import Imagepath from '../../Utils/imagepath';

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
   const navigation =
     useNavigation<NativeStackNavigationProp<RootStackParamList>>();

       const renderItem = ({ item }) => (
    <BookingCard
      id={item.id}
      title={item.title}
      subtitle={item.subtitle}
      image={item.image}
      onPress={() =>
        navigation.navigate('UnitDetailScreen', { bookingId: item.id })
      }
    />
  );
  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.heading}>Unit Details</BaseTextBold>
          <FlatList
      data={units || []}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={[
        styles.listContainer,
        units.length === 0 && styles.emptyListContainer,
      ]}
      ListEmptyComponent={
      <EmptyList  
        title="No Unit Details Available"
          description="Once your unit is fully booked and confirmed, all related details about your units will appear here."
          SvgIcon={Imagepath.EmptyUnitDetail} 
          />
        }
    />

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:GlobalStyles.colors.Light_Grey,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  heading: {
    fontSize: RFValue(18),
    marginBottom: 16,
    marginTop:60
  },
   listContainer: {
    paddingBottom: 20,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default UnitDetailList;
