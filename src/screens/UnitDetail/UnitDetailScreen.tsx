import React, {useContext, useEffect, useMemo} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ScrollView,
  ActivityIndicator,
  Text,
  Platform,
  Alert,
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
import UnitDetailShimmer from '../../components/Shimmer/UnitDetailShimmer';

// Reusable Components

const UnitDetailScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  // Get params with proper typing
  const {bookingId, userEmail, salesOffice} = route.params as {
    bookingId: string;
    userEmail?: string;
    salesOffice?: string | null;
  };

  // console.log('🔍 UnitDetailScreen - route params:', { bookingId, userEmail, salesOffice });

  // Memoized selectors to prevent unnecessary rerenders
  const unitDetails = useSelector((state: any) => state?.user?.unitDetails);
  const unitDetailsLoading = useSelector((state: any) => state?.user?.unitDetailsLoading);
  const unitDetailsError = useSelector((state: any) => state?.user?.unitDetailsError);
  const accountStatement = useSelector((state: any) => state?.user?.AccountStatement);
  const accountStatementLoading = useSelector((state: any) => state?.user?.accountStatementLoading);
  const accountStatementError = useSelector((state: any) => state?.user?.accountStatementError);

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
      console.log('🔍 UnitDetailScreen - Fetching statement with salesOffice:', salesOffice || 'null (will auto-detect)');
      dispatch(getStatementAccount({
        documentNumber: bookingId,
        salesOffice: salesOffice || null // Use salesOffice from route params
      }));
    }
  }, [bookingId, salesOffice, dispatch]); 

  // Handle AccountStatement errors
  useEffect(() => {
    if (accountStatementError) {
      console.error('AccountStatement Error:', accountStatementError);
      Alert.alert(
        'Error Loading Statement',
        'Unable to load the account statement. Please check your internet connection and try again.',
        [
          {
            text: 'Retry',
            onPress: () => {
              if (bookingId) {
                dispatch(getStatementAccount({
                  documentNumber: bookingId,
                  salesOffice: salesOffice || null // Use salesOffice from route params
                }));
              }
            }
          },
          {
            text: 'OK',
            style: 'cancel'
          }
        ]
      );
    }
  }, [accountStatementError, bookingId, salesOffice, dispatch]);

  console.log("AccountStatement----->", accountStatement)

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

  const InfoCard = ({icon, title, children}: any) => (
    <View style={styles.infoCard}>
      <View style={styles.titleRow}>
        <View style={styles.iconCircle}>{icon}</View>
        <BaseTextBold style={styles.infoTitle}>{title}</BaseTextBold>
      </View>
      {children}
    </View>
  );

  const Accordion = ({title, children}: any) => {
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

  // Add a timeout fallback for account statement loading
  React.useEffect(() => {
    if (accountStatementLoading) {
      // If account statement is still loading after 35 seconds, show content anyway
      const timeoutId = setTimeout(() => {
        console.log('⚠️ Account statement loading timeout - proceeding to show content');
      }, 35000);
      
      return () => clearTimeout(timeoutId);
    }
  }, [accountStatementLoading]);

  // Show shimmer only while loading unit details
  // Account statement can load in background to prevent infinite loading
  const isLoading = unitDetailsLoading;

  if (isLoading) {
    return (
      <View style={{flex: 1, backgroundColor: colors.background}}>
        <BackButton onPress={() => navigation.goBack()} />
        <UnitDetailShimmer colors={colors} />
      </View>
    );
  }

  // Handle unit details error
  if (unitDetailsError) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.errorText}>Failed to load unit details</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => {
            if (bookingId && userEmail) {
              dispatch(getUnitDetails({
                userEmail,
                booking_Id: bookingId,
              }));
            }
          }}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Empty state
  if (!unitDetails) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.errorText}>No unit details found</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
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
          {accountStatementLoading && !accountStatement ? (
            <View style={{paddingVertical: 20, alignItems: 'center'}}>
              <ActivityIndicator size="small" color={GlobalStyles.colors.Primary_Blue} />
              <BaseText style={{marginTop: 10, color: colors.text3}}>
                Loading account statement...
              </BaseText>
            </View>
          ) : accountStatementError ? (
            <View style={{paddingVertical: 20, alignItems: 'center'}}>
              <BaseText style={{color: 'red', textAlign: 'center'}}>
                Failed to load account statement
              </BaseText>
              <TouchableOpacity
                style={{marginTop: 10, padding: 8, backgroundColor: GlobalStyles.colors.Primary_Blue, borderRadius: 6}}
                onPress={() => {
                  if (bookingId) {
                    dispatch(getStatementAccount({
                      documentNumber: bookingId,
                      salesOffice: salesOffice || null // Use salesOffice from route params
                    }));
                  }
                }}
              >
                <BaseText style={{color: 'white', fontSize: RFValue(12)}}>Retry</BaseText>
              </TouchableOpacity>
            </View>
          ) : renderDetailRows([
            ['Project Name:', accountStatement?.d?.SalesOfficeDescription ?? '-'],
            ['Customer Name:', accountStatement?.d?.CustomerName ?? '-'],
            ['Co-applicant:', accountStatement?.d?.CoApplicant1 ?? '-'],
            [
              'Date of Statement:',
              accountStatement?.d?.DateOfStatement
                ? new Date(
                    `${accountStatement.d.DateOfStatement.substring(0, 4)}-${accountStatement.d.DateOfStatement.substring(4, 6)}-${accountStatement.d.DateOfStatement.substring(6, 8)}`
                  ).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })
                : '-',
            ],            
            ['Unit Number:', accountStatement?.d?.UnitNumber ?? '-'],
            ['Area in Sq. Ft:', accountStatement?.d?.Area ?? '-'],
            [
              'Agreement of Sale Date:',
              accountStatement?.d?.AgreementOfSaleDate
                ? new Date(
                    `${accountStatement.d.AgreementOfSaleDate.substring(0, 4)}-${accountStatement.d.AgreementOfSaleDate.substring(4, 6)}-${accountStatement.d.AgreementOfSaleDate.substring(6, 8)}`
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
                accountStatement?.d?.AgreementOfSaleValue
                  ? Number(accountStatement.d.AgreementOfSaleValue).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
                        
            [`GST on AOS Value: (${accountStatement?.d?.GSTOnAOS ?? '-'})`, `₹${Number(accountStatement.d.GSTValue).toLocaleString('en-IN') ?? '-'}`],
            [
              'Total Sale Value with GST (A):',
              `₹${
                accountStatement?.d?.TotalSaleValue
                  ? Number(accountStatement.d.TotalSaleValue).toLocaleString('en-IN')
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
                accountStatement?.d?.CorpusFund
                  ? Number(accountStatement.d.CorpusFund).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Advance Maintenance + GST:',
              `₹${
                accountStatement?.d?.AdvanceMaintenance
                  ? Number(accountStatement.d.AdvanceMaintenance).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Legal Charges + GST:',
              `₹${
                accountStatement?.d?.LegalCharges
                  ? Number(accountStatement.d.LegalCharges).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Modification Charges + GST:',
              `₹${
                accountStatement?.d?.ModificationCharges
                  ? Number(accountStatement.d.ModificationCharges).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Interest Payable + GST:',
              `₹${
                accountStatement?.d?.InterestPayable
                  ? Number(accountStatement.d.InterestPayable).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Transfer Fee + GST:',
              `₹${
                accountStatement?.d?.TransferFee
                  ? Number(accountStatement.d.TransferFee).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Additional Charges Total (B):',
              `₹${
                accountStatement?.d?.AdditionalChargesTotal
                  ? Number(accountStatement.d.AdditionalChargesTotal).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Total Cost (Net Value)\nIncluding Additional Charges (A):',
              `₹${
                accountStatement?.d?.TotalCost
                  ? Number(accountStatement.d.TotalCost).toLocaleString('en-IN')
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
                accountStatement?.d?.InvoiceAmount
                  ? Number(accountStatement.d.InvoiceAmount).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Received Amount (Annexure II):',
              `₹${
                accountStatement?.d?.ReceivedAmmount
                  ? Number(accountStatement.d.ReceivedAmmount).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Due payable as per invoiced amount (D):',
              `₹${
                accountStatement?.d?.DuePayable
                  ? Number(accountStatement.d.DuePayable).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Interest Paid:',
              `₹${
                accountStatement?.d?.InterestAmount
                  ? Number(accountStatement.d.InterestAmount).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
            [
              'Total Due Payable (F):',
              `₹${
                accountStatement?.d?.TotalDue
                  ? Number(accountStatement.d.TotalDue).toLocaleString('en-IN')
                  : '-'
              }`,
            ],
          ])}
        </Accordion>

        {/* Show loading indicator if account statement is still loading after content is shown */}
        {accountStatementLoading && accountStatement && (
          <View style={{paddingVertical: 10, alignItems: 'center'}}>
            <ActivityIndicator size="small" color={GlobalStyles.colors.Primary_Blue} />
            <BaseText style={{marginTop: 5, color: colors.text3, fontSize: RFValue(10)}}>
              Updating account statement...
            </BaseText>
          </View>
        )}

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
    retryButton: {
      backgroundColor: '#0c4ca3',
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 8,
      marginTop: 16,
      alignSelf: 'center',
    },
    retryButtonText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: '600',
    },
  });

export default UnitDetailScreen;
