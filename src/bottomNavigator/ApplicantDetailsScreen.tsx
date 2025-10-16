import React, {useContext} from 'react';
import {View, StyleSheet, Image, ScrollView, Platform} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import BackButton from '../ReusableComponents/BackButton';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {ThemeContext} from '../theme/ThemeProvider';

const ApplicantDetailsScreen = ({route}: {route: any}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const {data} = route.params;
  // console.log('data---->', data);

 // utils/masking.js (or inline)
const maskLast4 = (val) => {
  if (!val && val !== 0) return '-';
  const s = String(val).replace(/\s/g, ''); // remove spaces
  if (s.length <= 4) return s;
  const masked = '*'.repeat(s.length - 4) + s.slice(-4);
  return masked;
};

// Aadhaar-specific with spacing
const maskAadhaarLast4 = (val) => {
  if (!val) return '-';
  const s = String(val).replace(/\s/g, '');
  if (s.length <= 4) return s;
  const last4 = s.slice(-4);
  const maskedGroups = '*'.repeat(s.length - 4);
  // format as groups of 4 for readability
  const formatted = maskedGroups + last4;
  return formatted.replace(/(.{4})/g, '$1 ').trim(); 
};

// PAN-specific
const maskPanLast4 = (val) => maskLast4(val);


  // Function to format date from YYYYMMDD to DD/MM/YYYY
  const formatDate = (dateString: string): string => {
    if (!dateString || dateString.length !== 8) return dateString;
    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);
    return `${day}/${month}/${year}`;
  };

  // Reusable InfoRow Component
  const InfoRow = ({label, value}: {label: string; value: string}) => (
    <View style={styles.infoRow}>
      <BaseTextBold style={styles.label}>{label}</BaseTextBold>
      <BaseText style={styles.value}>{value || '-'}</BaseText>
    </View>
  );

  // Render single applicant details
  const renderApplicantDetails = () => (
    <View style={styles.applicantContainer}>
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Image source={require('../assets/user.png')} style={styles.avatar} />
        </View>
        <View>
          <BaseTextBold style={styles.profileName}>
            {data?.sapName || data?.name || '-'}
          </BaseTextBold>
          <BaseText style={styles.profileRole}>{data?.role || '-'}</BaseText>
        </View>
      </View>

      {/* Info Card */}
      <View style={styles.infoCard}>
        <InfoRow
          label="Date of Birth:"
          value={data?.sapDob ? formatDate(data.sapDob) : data?.dob || '-'}
        />
        <InfoRow
          label="Mobile Number:"
          value={data?.sapMobile || data?.mobile || '-'}
        />
        <InfoRow
          label="Email ID:"
          value={data?.sapEmail || data?.email || '-'}
        />
       <InfoRow
        label="Aadhaar Number:"
        value={maskAadhaarLast4(data?.sapAdhaar || data?.adhaar)}
      />
      <InfoRow
        label="Pan Number:"
        value={maskPanLast4(data?.sapPan || data?.pan)}
      />
      {data?.sapPassport && (
        <InfoRow label="Passport:" value={data.sapPassport} />
      )}
      </View>
    </View>
  );

  return (
    <View style={{flex: 1, backgroundColor: colors.background}}>
      <BackButton onPress={() => navigation.goBack()} />

      <ScrollView style={styles.container}>
        {/* Single Applicant Details */}
        {renderApplicantDetails()}
      </ScrollView>
    </View>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 16,
      paddingTop: 16,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 50,
    },
    loadingText: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginTop: 10,
    },
    applicantContainer: {
      marginBottom: 20,
    },
    sectionHeader: {
      marginVertical: 20,
      paddingHorizontal: 4,
    },
    sectionTitle: {
      fontSize: RFValue(16),
      color: colors.text1,
    },
    noCoApplicantsContainer: {
      padding: 20,
      alignItems: 'center',
    },
    noCoApplicantsText: {
      fontSize: RFValue(12),
      color: colors.text3,
      textAlign: 'center',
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
      borderWidth: 1,
      borderColor: colors.BorderColor,
    },
    avatarContainer: {
      marginRight: 12,
      width: 60,
      height: 60,
    },
    avatar: {
      width: 60,
      height: 60,
      resizeMode: 'contain',
    },
    profileName: {
      fontSize: RFValue(14),
      color: colors.text1,
      flexShrink: 1,
      maxWidth: '95%',
    },
    profileRole: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginTop: Platform.OS === 'ios' ? 4 : -10,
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
      borderWidth: 1,
      borderColor: colors.BorderColor,
    },
    infoRow: {
      marginBottom: 12,
    },
    label: {
      fontSize: RFValue(12),
      marginBottom: 2,
      color: colors.text1,
    },
    value: {
      fontSize: RFValue(12),
      color: colors.text3,
    },
  });

export default ApplicantDetailsScreen;
