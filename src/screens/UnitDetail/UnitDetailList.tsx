import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useContext,useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Platform,
  RefreshControl
} from 'react-native';
import BookingCard from '../../ReusableComponents/BookingCard';
import BackButton from '../../ReusableComponents/BackButton';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import EmptyList from '../../ReusableComponents/EmptyList';
import Imagepath from '../../Utils/imagepath';
import { useAppDispatch } from '../SplashScreen';
import { useSelector } from 'react-redux';
import { getUnitList } from '../../redux/Slices/authSlice/thunk';
import { ThemeContext } from '../../theme/ThemeProvider';
import { wp } from '../../Utils/Responsive';

// Add type for navigation params
type UnitDetailScreenParams = {
  bookingId: string;
  userEmail: string;
};

const UnitDetailList = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);


  // Updated selector with proper typing
  const { unitList, unitListLoading, unitListError } = useSelector((state) => ({
    unitList: state?.user.unitList?.data,
    unitListLoading: state?.user.unitListLoading,
    unitListError: state?.user.unitListError
  }));

  const [refreshing, setRefreshing] = useState(false);

  const fetchUnits = useCallback(() => {
    const email = userInfo?.customerData?.matchedUser?.Email;
    if (email) {
      return dispatch(getUnitList({ userEmail: email }));
    }
    return Promise.resolve(); // fallback if no email
  }, [dispatch, userInfo]);

  useFocusEffect(
    React.useCallback(() => {
      fetchUnits();
    }, [fetchUnits])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUnits().finally(() => setRefreshing(false));
  }, [fetchUnits]);

  const { userInfo } = useSelector((state) => state.user);

  useFocusEffect(
    React.useCallback(() => {
      const email = userInfo?.customerData?.matchedUser?.Email;
      if (email) {
        dispatch(getUnitList({ userEmail: email }));
      }
    }, [dispatch, userInfo])
  );

  const renderItem = ({ item }: { item: { booking_id: string; name: string; unit_number: string; image_url: string } }) => {
    const userEmail = userInfo?.customerData?.matchedUser?.Email;
    if (!userEmail) return null;
    console.log(item?.image_url);
    
    return (
      <BookingCard
        id={item.booking_id}
        title={item.name}
        subtitle={`Unit Number: \n${item.unit_number}`}
        image={{ uri: item?.image_url }}
        onPress={() => navigation.navigate('UnitDetailScreen', {
          bookingId: item?.booking_id,
          userEmail: userEmail
        } as UnitDetailScreenParams)} // Explicit type casting
      />
    );
  };

  if (unitListLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={GlobalStyles.colors.Black} />
      </View>
    );
  }

  if (unitListError) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>{unitListError}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.heading}>Unit Details</BaseTextBold>

      <FlatList
        data={unitList || []}
        renderItem={renderItem}
        keyExtractor={(item) => item.booking_id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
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


const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
    paddingHorizontal: 5,
    paddingTop: 20,
  },
  heading: {
    fontSize: RFValue(18),
    marginBottom: 16,
    marginTop: '10%',
    marginLeft: 10,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal',
    color:colors.text1
  },
  listContainer: {
    paddingBottom: 20,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  errorText: {
    color: 'red',
    fontSize: RFValue(16),
    textAlign: 'center'
  }
});

export default UnitDetailList;