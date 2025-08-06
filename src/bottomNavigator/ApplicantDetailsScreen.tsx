import React, { useContext } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import BackButton from '../ReusableComponents/BackButton';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import { RFValue } from 'react-native-responsive-fontsize';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { ThemeContext } from '../theme/ThemeProvider';

const ApplicantDetailsScreen = ({route}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { colors } = useContext(ThemeContext);
      const styles = style(colors);

  const {data} = route.params;
  console.log('data---->', data);
  // Reusable InfoRow Component
const InfoRow = ({label, value}: {label: string; value: string}) => (
  <View style={styles.infoRow}>
    <BaseTextBold style={styles.label}>{label}</BaseTextBold>
    <BaseText style={styles.value}>{value}</BaseText>
  </View>
);

  return (
    <View style={{flex: 1,backgroundColor:colors.background}}>
      <BackButton onPress={() => navigation.goBack()} />

      <ScrollView style={styles.container}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Image
              source={require('../assets/user.png')} // Replace with your avatar icon
              style={styles.avatar}
            />
          </View>
          <View>
            <BaseTextBold style={styles.profileName}>{ data?.name ? data?.name :'-'}</BaseTextBold>
            <BaseText style={styles.profileRole}>{data?.role ? data?.role :'-'}</BaseText>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <InfoRow label="Date of Birth:" value={data?.dob ? data?.dob :'-'} />
          <InfoRow label="Mobile Number:" value={data?.mobile ? data?.mobile :'-'} />
          <InfoRow label="Email ID:" value={data?.email ? data?.email :'-'} />
          <InfoRow label="Aadhaar Number:" value={data?.adhaar ? data?.adhaar :'-'} />
          <InfoRow label="Pan Number:" value={data?.pan ? data?.pan :'-'} />
        </View>
      </ScrollView>
    </View>
  );
};



const style = (colors:any)=>StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:colors.background,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileCard: {
    backgroundColor: colors.bgcard,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginTop: 70,
    borderWidth:1,
    borderColor:colors.BorderColor
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  profileName: {
    fontSize: RFValue(14),
    color:colors.text1
  },
  profileRole: {
    fontSize: RFValue(12),
    color: colors.text3,
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: colors.bgcard,
    borderRadius: 16,
    padding: 16,
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 24,
    borderWidth:1,
    borderColor:colors.BorderColor
  },
  infoRow: {
    marginBottom: 12,
  },
  label: {
    fontSize: RFValue(12),
    marginBottom: 2,
    color:colors.text1
  },
  value: {
    fontSize: RFValue(12),
    color: colors.text3,
  },
});

export default ApplicantDetailsScreen;
