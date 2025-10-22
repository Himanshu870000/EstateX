import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useContext,useState, useCallback, useMemo } from 'react';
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


  // Memoized selectors to prevent unnecessary rerenders
  const unitList = useSelector((state: any) => state?.user.unitList?.data);
  const unitListLoading = useSelector((state: any) => state?.user.unitListLoading);
  const unitListError = useSelector((state: any) => state?.user.unitListError);
  const userInfo = useSelector((state: any) => state?.user);

  const [refreshing, setRefreshing] = useState(false);

  // Memoized user email to prevent unnecessary effect runs
  const userEmail = useMemo(() => {
    const email = userInfo?.userInfo?.customerData?.matchedUser?.Email || 
                  userInfo?.customerData?.matchedUser?.Email ||
                  userInfo?.userInfo?.email ||
                  userInfo?.email;
    // console.log('🔍 UnitDetailList - userEmail calculation:', email);
    return email;
  }, [userInfo?.userInfo?.customerData?.matchedUser?.Email, userInfo?.customerData?.matchedUser?.Email, userInfo?.userInfo?.email, userInfo?.email]);

  // Debug logging
  // console.log('🔍 UnitDetailList - unitList:', unitList);
  // console.log('🔍 UnitDetailList - unitListLoading:', unitListLoading);
  // console.log('🔍 UnitDetailList - unitListError:', unitListError);
  // console.log('🔍 UnitDetailList - userEmail:', userEmail);
  // console.log('🔍 UnitDetailList - userInfo:', userInfo);
  // console.log('🔍 UnitDetailList - userInfo.userInfo.customerData:', userInfo?.userInfo?.customerData);
  // console.log('🔍 UnitDetailList - userInfo.userInfo.customerData.matchedUser:', userInfo?.userInfo?.customerData?.matchedUser);
  // console.log('🔍 UnitDetailList - userInfo.customerData:', userInfo?.customerData);
  // console.log('🔍 UnitDetailList - userInfo.customerData.matchedUser:', userInfo?.customerData?.matchedUser);

  const fetchUnits = useCallback(() => {
    // console.log('🔍 UnitDetailList - fetchUnits called with userEmail:', userEmail);
    if (userEmail) {
      // console.log('🔍 UnitDetailList - Dispatching getUnitList');
      return dispatch(getUnitList({ userEmail }));
    }
    // console.log('🔍 UnitDetailList - No userEmail, skipping fetch');
    return Promise.resolve(); // fallback if no email
  }, [dispatch, userEmail]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUnits().finally(() => setRefreshing(false));
  }, [fetchUnits]);

  useFocusEffect(
    React.useCallback(() => {
      fetchUnits();
    }, [fetchUnits])
  );

  // Get bookings data from Redux to access salesOffice
  const bookings = useSelector((state: any) => state?.user?.bookingData?.bookings);
  
  // console.log('🔍 UnitDetailList - bookings:', bookings);

  const renderItem = ({ item }: { item: any }) => {
    // console.log('🔍 UnitDetailList - renderItem item:', item);
    // console.log('🔍 UnitDetailList - item.booking_id:', item?.booking_id);
    // console.log('🔍 UnitDetailList - item keys:', Object.keys(item || {}));
    
    // Find matching booking to get salesOffice (bookings use sapId, units use booking_id)
    const matchingBooking = bookings?.find((b: any) => 
      b.sapId === item?.booking_id || 
      b.booking_id === item?.booking_id
    );
    
    const salesOffice = matchingBooking?.salesOffice || matchingBooking?.SalesOffice;
    
    // console.log('🔍 UnitDetailList - matchingBooking:', matchingBooking);
    // console.log('🔍 UnitDetailList - extracted salesOffice:', salesOffice);
    
    return (
      <BookingCard
        id={item.booking_id}
        title={item.name}
        subtitle={`Unit Number: \n${item.unit_number}`}
        image={{ uri: item?.image_url }}
        onPress={() => {
          // console.log('🔍 UnitDetailList - Navigating with salesOffice:', salesOffice);
          navigation.navigate('UnitDetailScreen', {
            bookingId: item?.booking_id,
            userEmail: userEmail || '', // Provide fallback for userEmail
            salesOffice: salesOffice // Pass salesOffice to UnitDetailScreen
          } as any);
        }}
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
      <BaseTextBold style={styles.heading}>Statement of Accounts</BaseTextBold>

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
            title="No Statement of Accounts Available"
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