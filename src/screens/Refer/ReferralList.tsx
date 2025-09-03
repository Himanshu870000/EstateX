import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../SplashScreen';
import {getReferrals, Referral} from '../../redux/Slices/authSlice/thunk';
import React, {useState, useContext,useCallback, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import BackButton from '../../ReusableComponents/BackButton';
import Dropdown from '../../ReusableComponents/DropDown';
import Imagepath from '../../Utils/imagepath';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import {useFocusEffect} from '@react-navigation/native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../../theme/ThemeProvider';
import { wp } from '../../Utils/Responsive';

const renderShimmer = () => (
  <View>
    {[...Array(3)].map((_, i) => (
      <ShimmerPlaceholder
        key={i}
        LinearGradient={LinearGradient}
        style={{
          marginHorizontal: 20,
          marginBottom: 16,
          height: 120,
          borderRadius: 8,
          width: '90%',
        }}
        shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
      />
    ))}
  </View>
);

const ReferralList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const referralsData = useSelector((state: any) => state.user.referrals);
  const loading = useSelector((state: any) => state.user.loading);
  const userInfo = useSelector((state: any) => state.user.userInfo);
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const [selectedFilter, setSelectedFilter] = useState('This Month');

  // Filter options
  const filterOptions = ['Today', 'This Week', 'This Month', 'This Year'];

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
  
    if (userInfo?.customerData?.matchedUser?.Email) {
      fetchReferrals(); // no filter -> will default to THIS_MONTH
    } else {
      setRefreshing(false);
    }
  }, [userInfo]);
  
  const fetchReferrals = (filterValue?: string) => {
    if (userInfo?.customerData?.matchedUser?.Email) {
      const apiFilterValue = filterValue
        ? filterValue.toUpperCase().replace(/\s+/g, '_')
        : 'THIS_MONTH'; // ✅ default filter
  
      console.log('selected filter --->', apiFilterValue);
  
      dispatch(
        getReferrals({
          userEmail: userInfo.customerData.matchedUser.Email,
          filter: apiFilterValue,
        }),
      ).finally(() => {
        setRefreshing(false);
      });
    } else {
      setRefreshing(false);
    }
  };
  
  // 🔹 Run on screen focus
  useFocusEffect(
    useCallback(() => {
      fetchReferrals(); // will default to THIS_MONTH
    }, [userInfo])
  );
  

  const handleFilterSelect = (filterValue: string) => {
    setSelectedFilter(filterValue);
    fetchReferrals(filterValue);
  };

  // ✅ Fetch once on screen load with default filter
  useEffect(() => {
    fetchReferrals(selectedFilter);
  }, [userInfo]); // fire once when userInfo is available

  const referrals: Referral[] = referralsData?.referrals || [];

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.navigate('DrawerNavigator')} />
      <BaseTextBold style={styles.heading}>Refer & Earn</BaseTextBold>

      <Dropdown
        options={filterOptions}
        selected={selectedFilter}
        onSelect={handleFilterSelect}
      />

      {loading ? (
        renderShimmer()
      ) : (
        <FlatList
          data={referrals}
          keyExtractor={(item: Referral, idx: number) =>
            item.referral_id || idx.toString()
          }
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2196F3']} // Android spinner color
              tintColor="#2196F3" // iOS spinner color
            />
          }
          renderItem={({item}: {item: Referral}) => (
            <View style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.avatarCircle}>
                  <Imagepath.PERSON_SVG />
                </View>
                <View style={styles.details}>
                  <BaseTextBold style={styles.name}>{item.name}</BaseTextBold>
                  <BaseText style={styles.property}>
                    Property Name: {item.property_name}
                  </BaseText>
                </View>
              </View>
              {/* <BaseText style={styles.info}>
                Email ID:{' '}
                <BaseText style={styles.infoValue}>
                  {item.email || '-'}
                </BaseText>
              </BaseText> */}
              <BaseText style={styles.info}>
                Phone Number:{' '}
                <BaseText style={styles.infoValue}>{item.phone}</BaseText>
              </BaseText>
              <View
                style={[
                  styles.statusTag,
                  item.status === 'Booked' ? styles.booked : styles.notBooked,
                ]}>
                <BaseTextBold style={styles.statusBaseText}>
                  {item.status}
                </BaseTextBold>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={{alignItems: 'center', marginTop: 60}}>
              <Imagepath.REFERRAL_NO_DATA />
              <BaseTextBold
                style={styles.empty_title}>
                No Referrals Yet
              </BaseTextBold>
              <BaseText
                style={styles.empty_sub_title}>
                Refer your friends and earn exciting rewards when they book a
                property.
              </BaseText>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={styles.referButton}
        onPress={() => navigation.navigate('ReferralForm')}>
        <BaseTextBold style={styles.referButtonBaseText}>
          Refer now
        </BaseTextBold>
      </TouchableOpacity>
    </View>
  );
};

export default ReferralList;

const {width} = Dimensions.get('window');

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
      paddingHorizontal: 16,
    },
    heading: {
      fontSize: RFValue(18),
      marginBottom: 10,
      marginTop: wp('12'),
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    dropdown: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.bgcard,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Grey,
      justifyContent: 'flex-start',
      marginBottom: 16,
    },
    dropdownBaseText: {
      fontSize: RFValue(12),
      color: colors.text3,
      paddingHorizontal: 15,
    },
    scrollContent: {
      paddingBottom: 120,
      paddingTop: 20,
    },
    referButton: {
      backgroundColor: colors.Sky_Blue,
      position: 'absolute',
      bottom: 20,
      alignSelf: 'center',
      width: width - 32,
      paddingVertical: Platform.OS === 'ios' ? 15 : 10,
      borderRadius: 24,
      alignItems: 'center',
    },
    referButtonBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(13),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    card: {
      backgroundColor: colors.bgcard,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      shadowColor: GlobalStyles.colors.Black,
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
      elevation: 2,
    },
    cardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    avatarCircle: {
      width: 42,
      height: 42,
      borderRadius: 21,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    details: {
      flex: 1,
    },
    name: {
      fontSize: RFValue(13),
      color: colors.text1,
    },
    property: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginTop: 2,
    },
    info: {
      fontSize: RFValue(11),
      color: colors.text1,
      marginBottom: 4,
    },
    infoValue: {
      fontWeight: '500',
      color: colors.text3,
    },
    statusTag: {
      alignSelf: 'flex-start',
      paddingHorizontal: 14,
      borderRadius: 20,
      marginTop: 10,
      paddingVertical: Platform.OS === 'ios' ? 8 : 0,
    },
    booked: {
      backgroundColor: GlobalStyles.colors.Primary_Red,
    },
    notBooked: {
      backgroundColor: GlobalStyles.colors.Primary_Orange,
    },
    statusBaseText: {
      fontSize: RFValue(10),
      color: GlobalStyles.colors.White,
      fontWeight: '600',
    },
    empty_title: {
      fontSize: 20, 
      marginBottom: 8, 
      textAlign: 'center',
      color: colors?.currentTheme === 'dark' ? GlobalStyles.colors.White : GlobalStyles.colors.Black,
    },
    empty_sub_title: {
      fontSize: 16,
      color: colors?.currentTheme === 'dark' ? GlobalStyles.colors.White : GlobalStyles.colors.Black,
      textAlign: 'center',
      maxWidth: 328,
    }
  });
