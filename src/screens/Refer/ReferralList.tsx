import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../SplashScreen';
import { getReferrals, Referral } from '../../redux/Slices/authSlice/thunk';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BackButton from '../../ReusableComponents/BackButton';
import Imagepath from '../../Utils/imagepath';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { useFocusEffect } from '@react-navigation/native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';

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
import { RFValue } from "react-native-responsive-fontsize";

const ReferralList = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const referralsData = useSelector((state: any) => state.user.referrals);
  const loading = useSelector((state: any) => state.user.loading);
  const userInfo = useSelector((state: any) => state.user.userInfo);

  useFocusEffect(
    React.useCallback(() => {
      if (userInfo?.customerData?.matchedUser?.Email) {
        dispatch(getReferrals({ userEmail: userInfo.customerData.matchedUser.Email }));
      }
    }, [userInfo, dispatch])
  );

  const referrals: Referral[] = referralsData?.referrals || [];

  return (
    <View style={styles.container}>
      <BackButton onPress={()=>navigation.navigate('DrawerNavigator')}/>
      <BaseTextBold style={styles.heading}>Refer & Earn</BaseTextBold>

      <TouchableOpacity style={styles.dropdown}>
        <Icon name="chevron-down" size={18} color="#000" />
        <BaseTextBold style={styles.dropdownBaseText}>This month</BaseTextBold>
      </TouchableOpacity>

      {loading ? (
        renderShimmer()
      ) : (
        <FlatList
          data={referrals}
          keyExtractor={(item: Referral, idx: number) => item.referral_id || idx.toString()}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }: { item: Referral }) => (
            <View style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.avatarCircle}>
                  <Imagepath.PERSON_SVG />
                </View>
                <View style={styles.details}>
                  <BaseTextBold style={styles.name}>{item.name}</BaseTextBold>
                  <BaseText style={styles.property}>Property Name: {item.property_name}</BaseText>
                </View>
              </View>
              <BaseText style={styles.info}>Email ID: <BaseText style={styles.infoValue}>{item.email || '-'}</BaseText></BaseText>
              <BaseText style={styles.info}>Phone Number: <BaseText style={styles.infoValue}>{item.phone}</BaseText></BaseText>
              <View
                style={[
                  styles.statusTag,
                  item.status === 'Booked' ? styles.booked : styles.notBooked,
                ]}
              >
                <BaseTextBold style={styles.statusBaseText}>{item.status}</BaseTextBold>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 60 }}>
              <Imagepath.REFERRAL_NO_DATA />
              <BaseTextBold style={{ fontSize: 20, marginBottom: 8, textAlign: 'center' }}>No Referrals Yet</BaseTextBold>
              <BaseText style={{ fontSize: 16, color: '#555', textAlign: 'center', maxWidth: 328 }}>
                Refer your friends and earn exciting rewards when they book a property.
              </BaseText>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.referButton} onPress={() => navigation.navigate('ReferralForm')}>
        <BaseTextBold style={styles.referButtonBaseText}>Refer now</BaseTextBold>
      </TouchableOpacity>
    </View>
  );
};

export default ReferralList;

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    padding: 16,
  },
  heading: {
    fontSize: RFValue(20),
    marginBottom: 30,
    marginTop:60
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor:GlobalStyles.colors.White,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Grey,
    justifyContent: 'flex-start',
    marginBottom: 16,
  },
  dropdownBaseText: {
    fontSize: RFValue(14),
    color: '#222',
    paddingHorizontal: 15
  },
  scrollContent: {
    paddingBottom: 120,
  },
  referButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    width: width - 32,
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: 'center',
  },
  referButtonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(15),
    fontWeight: '600',
  },
  card: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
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
    fontSize: RFValue(15)
  },
  property: {
    fontSize: RFValue(12),
    color: '#888',
    marginTop: 2,
  },
  info: {
    fontSize: RFValue(13),
    color: '#333',
    marginBottom: 4,
  },
  infoValue: {
    fontWeight: '500',
    color: '#444',
  },
  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    borderRadius: 20,
    marginTop: 10,
  },
  booked: {
    backgroundColor: GlobalStyles.colors.Primary_Red,
  },
  notBooked: {
    backgroundColor: GlobalStyles.colors.Primary_Orange,
  },
  statusBaseText: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.White,
    fontWeight: '600',
  },
});
