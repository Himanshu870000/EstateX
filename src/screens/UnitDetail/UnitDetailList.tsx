import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  AppState,
} from 'react-native';
import BookingCard from '../../ReusableComponents/BookingCard';
import BackButton from '../../ReusableComponents/BackButton';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import FastImage from 'react-native-fast-image';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../SplashScreen';
import { useFocusEffect } from '@react-navigation/native';
import { getUnitDetails } from '../../redux/Slices/authSlice/thunk';

const UnitDetailList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const dispatch = useAppDispatch();

  const { userInfo } = useSelector((state: AppState) => state?.user);
  const unitDetails = useSelector((state: AppState) => state?.user?.unitDetails?.data);

  useFocusEffect(
    React.useCallback(() => {
      dispatch(getUnitDetails({
        userEmail: userInfo?.customerData?.matchedUser?.Email 
      }));
    }, [dispatch])
  );
  console.log(unitDetails.data)

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.heading}>Unit Details</BaseTextBold>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        {unitDetails?.data?.length > 0 ? (
          unitDetails.data.map((item: any, index: number) => (
            <BookingCard
              key={index}
              id={item.booking_id}
              title={item.name}
              subtitle={`Unit Number:\n${item.unit_number}`}
              image={{ uri: item.image_url }}
              onPress={() =>
                navigation.navigate('UnitDetailScreen')
              }
            />
          ))
        ) : (
          <Text>No unit details available.</Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  heading: {
    fontSize: RFValue(16),
    marginBottom: 16,
    marginTop: 60
  },
});

export default UnitDetailList;
