import React, {useContext, useEffect} from 'react';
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
import {useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {RFValue} from 'react-native-responsive-fontsize';
import {useAppDispatch} from '../SplashScreen';
import {useSelector} from 'react-redux';
import {getStatementAccount, getUnitDetails} from '../../redux/Slices/authSlice/thunk';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {ThemeContext} from '../../theme/ThemeProvider';

// Reusable Components

const UnitDetailScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  // Get params with proper typing
  const {bookingId, userEmail} = route.params as {
    bookingId: string;
    userEmail?: string;
  };

  // Selector with proper typing
  const {unitDetails, unitDetailsLoading, unitDetailsError} = useSelector(
    state => ({
      unitDetails: state?.user?.unitDetails,
      unitDetailsLoading: state?.user?.unitDetailsLoading,
      unitDetailsError: state?.user?.unitDetailsError,
    }),
  );
  const {AccountStatement  } = useSelector(
    (state: RootState) => state.user,
  );

  useEffect(() => {
    if (bookingId && userEmail) {
      dispatch(
        getUnitDetails({
          userEmail,
          booking_Id: bookingId,
        }),
      );
    }
  }, [dispatch, bookingId, userEmail]);

  useEffect(() => {
    if (bookingId) {
      dispatch(getStatementAccount(bookingId));
    }
  }, [bookingId]); 

  
  

  console.log("AccountStatement----->", AccountStatement)

  const project = unitDetails?.current_project;
  const account = project?.account_statement;
  const transaction = project?.transaction_details;
  const extra = project?.additional_charges;

  const handlePhoneCall = (phoneNumber: string) => {
    if (phoneNumber && phoneNumber !== 'N/A') {
      const phoneUrl = `tel:${phoneNumber}`;
      Linking.openURL(phoneUrl).catch(err => {
        console.error('Error opening phone dialer:', err);
      });
    }
  };

  const InfoCard = ({icon, title, children}) => (
    <View style={styles.infoCard}>
      <View style={styles.titleRow}>
        <View style={styles.iconCircle}>{icon}</View>
        <BaseTextBold style={styles.infoTitle}>{title}</BaseTextBold>
      </View>
      {children}
    </View>
  );

  const Accordion = ({title, children}) => {
    const [expanded, setExpanded] = React.useState(false);
    return (
      <View style={styles.accordion}>
        <TouchableOpacity
          style={styles.accordionHeader}
          onPress={() => setExpanded(!expanded)}>
          <BaseTextBold
            style={[
              styles.accordionTitle,
              expanded && styles.accordionTitleActive,
            ]}>
            {title}
          </BaseTextBold>
          {colors.currentTheme === 'light' ? (
            expanded ? (
              <Imagepath.DownArrowBlue />
            ) : (
              <Imagepath.DOWN_ARROW_SVG />
            )
          ) : expanded ? (
            <Imagepath.DOWN_ARROW_WHITE_SVG />
          ) : (
            <Imagepath.DownArrow_D height={25} width={25} />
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
        <BaseTextBold style={styles.label}>{label}</BaseTextBold>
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
    <View style={{flex: 1, backgroundColor: colors.background}}>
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
            <TouchableOpacity
              onPress={() => handlePhoneCall(project?.phone_number ?? '')}
              disabled={!project?.phone_number || project?.phone_number === 'N/A'}>
              <BaseText style={[styles.cardContent, project?.phone_number && project?.phone_number !== 'N/A' && styles.clickableText]}>
                {project?.phone_number ?? 'N/A'}
              </BaseText>
            </TouchableOpacity>
          </InfoCard>
          <InfoCard icon={<Imagepath.WEBSITE_SVG />} title="Website">
            <BaseText
              style={styles.linkBaseText}
              onPress={() =>
                Linking.openURL('https://www.ramkyestates.com')
              }>
              {`https://www.ramkyestates.com` ?? 'Visit Website'}
            </BaseText>
          </InfoCard>
        </View>

        {/* Accordions */}
        <Accordion title="Statement of Account">
          {renderDetailRows([
            ['Project Name:', AccountStatement?.d?.SalesOfficeDescription ?? '-'],
            ['Customer Name:', AccountStatement?.d?.CustomerName ?? '-'],
            ['Co-applicant:', AccountStatement?.d?.CoApplicant1 ?? '-'],
            [
              'Date of Statement:',
              AccountStatement?.d?.DateOfStatement
                ? new Date(
                    `${AccountStatement.d.DateOfStatement.substring(0, 4)}-${AccountStatement.d.DateOfStatement.substring(4, 6)}-${AccountStatement.d.DateOfStatement.substring(6, 8)}`
                  ).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })
                : '-',
            ],            
            ['Unit Number:', AccountStatement?.d?.UnitNumber ?? '-'],
            ['Area in Sq. Ft:', AccountStatement?.d?.Area ?? '-'],
            [
              'Agreement of Sale Date:',
              AccountStatement?.d?.AgreementOfSaleDate
                ? new Date(
                    `${AccountStatement.d.AgreementOfSaleDate.substring(0, 4)}-${AccountStatement.d.AgreementOfSaleDate.substring(4, 6)}-${AccountStatement.d.AgreementOfSaleDate.substring(6, 8)}`
                  ).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })
                : '-'
            ],
            [
              'Agreement of Sale Value:',
              `₹${
                AccountStatement?.d?.AgreementOfSaleValue
                  ? Number(AccountStatement.d.AgreementOfSaleValue).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
                        
            [`GST on AOS Value: (${AccountStatement?.d?.GSTOnAOS ?? '-'})`, `₹${AccountStatement?.d?.GSTValue ?? '-'}`],
            [
              'Total Sale Value with GST (A):',
              `₹${
                AccountStatement?.d?.TotalSaleValue
                  ? Number(AccountStatement.d.TotalSaleValue).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
          ])}
        </Accordion>

        <Accordion title="Additional Charges">
          {renderDetailRows([
            [
              'Corpus fund:',
              `₹${
                AccountStatement?.d?.CorpusFund
                  ? Number(AccountStatement.d.CorpusFund).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Advance Maintenance + GST:',
              `₹${
                AccountStatement?.d?.AdvanceMaintenance
                  ? Number(AccountStatement.d.AdvanceMaintenance).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Legal Charges + GST:',
              `₹${
                AccountStatement?.d?.LegalCharges
                  ? Number(AccountStatement.d.LegalCharges).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Modification Charges + GST:',
              `₹${
                AccountStatement?.d?.ModificationCharges
                  ? Number(AccountStatement.d.ModificationCharges).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Interest Payable + GST:',
              `₹${
                AccountStatement?.d?.InterestPayable
                  ? Number(AccountStatement.d.InterestPayable).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Transfer Fee + GST:',
              `₹${
                AccountStatement?.d?.TransferFee
                  ? Number(AccountStatement.d.TransferFee).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Additional Charges Total (B):',
              `₹${
                AccountStatement?.d?.AdditionalChargesTotal
                  ? Number(AccountStatement.d.AdditionalChargesTotal).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Total Cost (Net Value)\nIncluding Additional Charges (A):',
              `₹${
                AccountStatement?.d?.TotalCost
                  ? Number(AccountStatement.d.TotalCost).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
          ])}
        </Accordion>

        <Accordion title="Transaction Details">
          {renderDetailRows([
            [
              'Transaction Amount (Annexure I):',
              `₹${
                AccountStatement?.d?.InvoiceAmount
                  ? Number(AccountStatement.d.InvoiceAmount).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Received Amount (Annexure II):',
              `₹${
                AccountStatement?.d?.ReceivedAmmount
                  ? Number(AccountStatement.d.ReceivedAmmount).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Due payable as per invoiced amount (D):',
              `₹${
                AccountStatement?.d?.InterestPayable
                  ? Number(AccountStatement.d.InterestPayable).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Interest Paid:',
              `₹${
                AccountStatement?.d?.InterestAmount
                  ? Number(AccountStatement.d.InterestAmount).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Total Due Payable (F):',
              `₹${
                AccountStatement?.d?.TotalDue
                  ? Number(AccountStatement.d.TotalDue).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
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

const style = (colors: any) =>
  StyleSheet.create({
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
      paddingHorizontal: 20,
      backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
      paddingBottom: 80,
      // width: '95%',
    },
    heading: {
      fontSize: RFValue(16),
      marginTop: '12%',
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
      marginBottom: Platform.OS === 'ios' ? 10 : 0,
    },
    subHeading: {fontSize: RFValue(12), color: colors.text3, marginBottom: 20},
    cardRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 16,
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
      marginBottom: 8,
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
      color: colors.text1,
    },
    cardContent: {
      fontSize: RFValue(11),
      color: colors.text2,
    },
    clickableText: {
      color: '#007AFF',
      textDecorationLine: 'underline',
    },
    linkBaseText: {
      fontSize: RFValue(11),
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
      marginBottom: 30,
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
      color: colors.text1,
    },
    accordionTitleActive: {
      color: colors.text5,
    },
    accordionContent: {
      marginTop: 10,
      paddingLeft: 10,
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
      marginBottom: 6,
    },
    label: {
      fontSize: RFValue(12),
      fontWeight: '500',
      flex: 1,
      color: colors.text1,
      marginTop: Platform.OS === 'ios' ? 10 : 0,
    },
    value: {
      fontSize: RFValue(12),
      color: colors.text3,
      flex: 1,
      textAlign: 'right',
      marginTop: Platform.OS === 'ios' ? 10 : 0,
    },
  });

export default UnitDetailScreen;
