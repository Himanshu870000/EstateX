import React, { useContext, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ScrollView,
  ActivityIndicator,
  Text,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/type';
import { RFValue } from 'react-native-responsive-fontsize';
import { useAppDispatch } from '../SplashScreen';
import { useSelector } from 'react-redux';
import { getUnitDetails } from '../../redux/Slices/authSlice/thunk';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { ThemeContext } from '../../theme/ThemeProvider';

// Reusable Components


const UnitDetailScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);


  // Get params with proper typing
  const { bookingId, userEmail } = route.params as {
    bookingId: string;
    userEmail?: string;
  };

  // Selector with proper typing
  const { unitDetails, unitDetailsLoading, unitDetailsError } = useSelector((state) => ({
    unitDetails: state?.user?.unitDetails,
    unitDetailsLoading: state?.user?.unitDetailsLoading,
    unitDetailsError: state?.user?.unitDetailsError
  }));

  useEffect(() => {
    if (bookingId && userEmail) {
      dispatch(getUnitDetails({
        userEmail,
        booking_Id: bookingId,
      }));
    }
  }, [dispatch, bookingId, userEmail]);

  const project = unitDetails?.current_project;
  const account = project?.account_statement;
  const tran = project?.transaction_details;
  const extra = project?.additional_charges;


  const InfoCard = ({ icon, title, children }) => (
    <View style={styles.infoCard}>
      <View style={styles.titleRow}>
        <View style={styles.iconCircle}>{icon}</View>
        <BaseTextBold style={styles.infoTitle}>{title}</BaseTextBold>
      </View>
      {children}
    </View>
  );

  const Accordion = ({ title, children }) => {
    const [expanded, setExpanded] = React.useState(false);
    return (
      <View style={styles.accordion}>
        <TouchableOpacity
          style={styles.accordionHeader}
          onPress={() => setExpanded(!expanded)}>
          <BaseTextBold style={[styles.accordionTitle, expanded && styles.accordionTitleActive]}>
            {title}
          </BaseTextBold>
          {/* <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={expanded ? '#0c4ca3' : '#000'}
        /> */}
          {colors.currentTheme === 'light' ? (
            expanded ? <Imagepath.DOWN_ARROW_SVG /> : <Imagepath.DownArrowBlue />
          ) : (
            expanded ? <Imagepath.DOWN_ARROW_WHITE_SVG/> : <Imagepath.DownArrow_D  height={25} width={25}/>
          )}

        </TouchableOpacity>
        {expanded && <View style={styles.accordionContent}>{children}</View>}
      </View>
    );
  };
  // Helper function to render detail rows
  const renderDetailRows = (items: [string, string][]) => {
    return items.map(([label, value], i) => (
      <View style={styles.detailRow} key={`${label}-${i}`}>
        <BaseText style={styles.label}>{label}</BaseText>
        <BaseText style={styles.value}>{value}</BaseText>
      </View>
    ));
  };

  // Loading state
  if (unitDetailsLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={GlobalStyles.colors.Black} />
      </View>
    );
  }

  // Error state
  if (unitDetailsError) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.errorText}>{unitDetailsError}</Text>
      </View>
    );
  }

  // Empty state
  if (!unitDetails) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.errorText}>No unit details found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />

        <BaseTextBold style={styles.heading}>
          {project?.project_name ?? 'Unit Details'}
        </BaseTextBold>
        <BaseText style={styles.subHeading}>
          Booking ID: {project?.booking_id ?? 'N/A'}
        </BaseText>

        {/* Info Cards */}
        <View style={styles.cardRow}>
          <InfoCard
            icon={<Imagepath.LOCATION_SVG width={30} height={30} />}
            title="Corporate Address">
            <BaseText style={styles.cardContent}>
              {project?.corporate_address ?? 'N/A'}
            </BaseText>
          </InfoCard>
        </View>

        <View style={styles.cardRow}>
          <InfoCard icon={<Imagepath.CALL_SVG />} title="Phone">
            <BaseText style={styles.cardContent}>
              {project?.phone_number ?? 'N/A'}
            </BaseText>
          </InfoCard>
          <InfoCard icon={<Imagepath.WEBSITE_SVG />} title="Website">
            <BaseText
              style={styles.linkBaseText}
              onPress={() => Linking.openURL(project?.website ?? 'https://example.com')}>
              {project?.website ?? 'Visit Website'}
            </BaseText>
          </InfoCard>
        </View>

        {/* Accordions */}
        <Accordion title="Statement of Account">
          {renderDetailRows([
            ['Total Sale Value', `₹${account?.total_sale_value ?? '-'}`],
            ['GST Value', `${account?.gst_value ?? '-'}%`],
            ['Sale Date', account?.sale_date ?? '-'],
            ['Unit Number', `${account?.unit_number ?? '-'}`],
            ['Total Area (sq.ft)', `${account?.total_area_sq_ft ?? '-'}`],
            ['Co-applicant', account?.co_applicant ?? '-'],
            ['Customer Name', account?.customer_name ?? '-'],
          ])}
        </Accordion>

        <Accordion title="Additional Charges">
          {renderDetailRows([
            ['Total Additional Charges', `₹${extra?.total_additional_charges ?? '-'}`],
            ['Transfer Fee', `₹${extra?.transfer_fee ?? '-'}`],
            ['Interest Payable', `₹${extra?.interest_payable ?? '-'}`],
            ['Legal Charges', `₹${extra?.legal_charges ?? '-'}`],
            ['Modification Charges', `₹${extra?.modification_charges ?? '-'}`],
            ['Advance Maintenance', `₹${extra?.advance_maintenance ?? '-'}`],
            ['Corpus Fund', `₹${extra?.corpus_fund ?? '-'}`],
          ])}
        </Accordion>

        <Accordion title="Transaction Details">
          {renderDetailRows([
            ['Total Due Payable', `₹${tran?.due_payable ?? '-'}`],
            ['Received Amount', `₹${tran?.received_amount ?? '-'}`],
            ['Transaction Amount', `₹${tran?.transaction_amount ?? '-'}`],
            ['Interest Paid', `₹${tran?.interest_paid ?? '-'}`],
          ])}
        </Accordion>
      </ScrollView>

      {/* <View style={styles.fixedButtonWrapper}>
        <TouchableOpacity 
          style={styles.downloadBtn}
          onPress={() => console.log('Download PDF')}>
          <BaseTextBold style={styles.downloadBaseText}>
            Download PDF
          </BaseTextBold>
        </TouchableOpacity>
      </View> */}
    </View>
  );
};


const style = (colors: any) => StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  errorText: {
    color: 'red',
    fontSize: RFValue(16),
    textAlign: 'center',
  },
  container: {
    padding: 20,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    paddingBottom: 80,
    // width: '95%',
  },
  heading: { fontSize: RFValue(16), marginTop: 60, color: colors.text1,fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal',marginBottom: Platform.OS === 'ios' ? 10 : 0 },
  subHeading: { fontSize: RFValue(12), color: colors.text3, marginBottom: 20 },
  cardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16
  },
  infoCard: {
    flex: 1,
    backgroundColor: colors.bgcard,
    borderWidth: 1,
    borderColor: colors.BorderColor,
    borderRadius: 14,
    padding: 14,
    minWidth: '45%',
    elevation: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8
  },
  iconCircle: {
    backgroundColor: colors.Sky_Blue,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTitle: {
    fontWeight: '600',
    fontSize: RFValue(12),
    color: colors.text1
  },
  cardContent: {
    fontSize: RFValue(10),
    color: colors.text2
  },
  linkBaseText: {
    fontSize: RFValue(10),
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
  accordion: {
    backgroundColor: colors.bgcard,
    borderWidth: 1,
    borderColor: colors.BorderColor,
    borderRadius: 14,
    marginVertical: 6,
    padding: 10,
    elevation: 1,
    marginBottom: 30
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  accordionTitle: {
    fontSize: RFValue(13),
    fontWeight: '600',
    color: colors.text1
  },
  accordionTitleActive: {
    color: colors.text5
  },
  accordionContent: {
    marginTop: 10,
    paddingLeft: 10
  },
  downloadBtn: {
    backgroundColor: '#0c4ca3',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
  },
  downloadBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
  },
  fixedButtonWrapper: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  label: {
    fontSize: RFValue(12),
    fontWeight: '500',
    flex: 1,
    color:colors.text1,
    marginTop: Platform.OS === 'ios' ? 10 : 0
  },
  value: {
    fontSize: RFValue(12),
    color:  colors.text3,
    flex: 1,
    textAlign: 'right',
     marginTop: Platform.OS === 'ios' ? 10 : 0
  },
});

export default UnitDetailScreen;