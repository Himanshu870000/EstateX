
import {useNavigation} from '@react-navigation/native';
import React, {useContext, useEffect, useMemo, useState} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  AppState,
  ScrollView,
  FlatList,
  TextInput,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Card from '../ReusableComponents/Card';
import DocumentViewer from '../ReusableComponents/DocumentViewer';
import DropdownModal from '../ReusableComponents/DropdownModal';
import BackButton from '../ReusableComponents/BackButton';
import BaseTextBold from '../components/Common/BaseTextBold';
import BaseText from '../components/Common/BaseText';
import SmartImage from '../components/Common/SmartImage';
import {useSelector, useDispatch} from 'react-redux';
import {
  getBookingList,
  getBookingListDetails,
  getSapDocument,
  getSapDocumentList,
} from '../redux/Slices/authSlice/thunk';
import Dropdown from '../ReusableComponents/DropDown';
import FilterDropdown from '../ReusableComponents/FilterDropdown';
import {downloadFile} from '../Utils/Helper';
import EmptyList from '../ReusableComponents/EmptyList';
import {RFValue} from 'react-native-responsive-fontsize';
import DocumentViewerWeb from '../ReusableComponents/DocumentViewerWeb';
import {ThemeContext} from '../theme/ThemeProvider';
import {wp} from '../Utils/Responsive';
import DocumentViewerPdf from '../ReusableComponents/DocumentViewerPdf';

const BookingDetailsScreen = ({route}) => {
  const [activeTab, setActiveTab] = useState('Booking Details');
  const [showViewer, setShowViewer] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('All');
  const [documentUri, setDocumentUri] = useState('');
  const [receiptViewerVisible, setReceiptViewerVisible] = useState(false);
  const [receiptUri, setReceiptUri] = useState('');
  const [loadingDocs, setLoadingDocs] = useState(true); // for docs list fetch
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false); // for PDF fetch
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);


  const dispatch = useDispatch();
  const {userInfo, bookingDetails} = useSelector(
    (state: AppState) => state?.user,
  );
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  const booking_details = bookingDetails?.booking_data.booking_details;

  const booking_id = route?.params?.booking_id;
  const { SapDocumentList } = useSelector((state: any) => state.user);


  console.log("booking_details--->",SapDocumentList)

  useEffect(() => {
    if (bookingDetails?.booking_data?.SapId) {
      setLoadingDocs(true);
      dispatch(getSapDocumentList({ documentNumber: bookingDetails?.booking_data?.SapId}))
        .finally(() => setLoadingDocs(false));
    } else {
      setLoadingDocs(false);
    }
  }, [bookingDetails?.booking_data?.SapId, dispatch]);

  useEffect(() => {
    if (!booking_id || !userInfo?.customerData?.matchedUser?.Email) return;

    const params = {
      userEmail: userInfo?.customerData?.matchedUser?.Email,
      bookingId: booking_id,
    };

    dispatch(getBookingListDetails(params))
      .unwrap()
      .then(response => {
        console.log('booking details inside data', response);
      })
      .catch(error => {
        console.error('Error fetching booking data:', error);
      });
  }, []);


  const handleToggle = ( item: any) => {
    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;
    setLoadingDocId(DocumentType); // mark which doc is loading

   
    const fetchDocument = (retryCount = 0) => {
      setLoading(true);
   
      dispatch(
        getSapDocument({ documentNumber: DocumentNumber, documentType: DocumentType })
      )
        .unwrap()
        .then((res) => {
          setSelectedDocumentUrl(res.pdfBase64);
          setModalVisible(true);
          setLoadingDocId(null); // success: stop loading

        })
        .catch((err) => {
          console.error(`Error fetching document (attempt ${retryCount + 1}):`, err);
   
          // Retry after 10 seconds
          setTimeout(() => {
            fetchDocument(retryCount + 1);
          }, 10000);
        })
        .finally(() => {
          setLoading(false);
        });
    };
   
    fetchDocument();
  };
  
  const navigation = useNavigation();

  const ApplicantCard = ({label, name, data, icon}: any) => {
    const navigation: any = useNavigation();
    const IconComponent = icon;

    return (
      <View style={styles.card}>
        <View>
          <BaseTextBold style={styles.cardLabel}>{label}</BaseTextBold>
          <BaseText style={styles.cardName}>{name}</BaseText>
          <TouchableOpacity
            style={styles.detailsRow}
            onPress={() =>
              navigation.navigate('ApplicantDetailsScreen', {data: data})
            }>
            <BaseTextBold style={styles.detailsLink}>View details</BaseTextBold>
            {colors.currentTheme == 'dark' ? (
              <Imagepath.RightArrWBg />
            ) : (
              <Imagepath.RightArr_D />
            )}
          </TouchableOpacity>
        </View>
        <View style={[styles.iconContainer,]}>
          <View style={{width: 60, height: 80}}>
            <IconComponent style={{marginTop:'60%'}} />
          </View>
        </View>
      </View>
    );
  };

  const paymentData =
    bookingDetails?.booking_data?.payment_plan?.payment_list || [];

  const stablePaymentData = useMemo(() => paymentData, [paymentData]);

  const filteredPayments = useMemo(() => {
    let filtered = [...paymentData];

    if (selectedMonth !== 'All') {
      filtered = filtered.filter(
        item =>
          item.payment_status.toLowerCase() === selectedMonth.toLowerCase(),
      );
    }

    if (searchText.trim() !== '') {
      const lowerSearch = searchText.toLowerCase();
      filtered = filtered.filter(
        item =>
          item.payment_name.toLowerCase().includes(lowerSearch) ||
          item.reciept_no.toLowerCase().includes(lowerSearch) ||
          item.payment_status.toLowerCase().includes(lowerSearch),
      );
    }

    return filtered;
  }, [paymentData, selectedMonth, searchText]);

  const renderTab = (label: any, index: number) => (
    <TouchableOpacity
      key={`key_${index}`}
      onPress={() => setActiveTab(label)}
      style={styles.tabItem}>
      <BaseTextBold
        style={[
          styles.tabBaseText,
          activeTab === label && styles.activeTabBaseText,
        ]}>
        {label}
      </BaseTextBold>
      {activeTab === label && <View style={styles.tabIndicator} />}
    </TouchableOpacity>
  );

  const renderItem = ({item, index}) => (
    <View style={styles.paymentCard} key={`pay_${index}`}>
      <BaseTextBold
        style={styles.paymentTitle}
        numberOfLines={1}
        ellipsizeMode="tail">
        {item?.payment_name || '-'}
      </BaseTextBold>

      <BaseText style={styles.paymentSub}>
        Receipt No:  {item?.reciept_no || '-'}
      </BaseText>

      {/* Status Badge */}
      <View
        style={[
          styles.statusBadge,
          item.payment_status === 'Paid'
            ? {backgroundColor: GlobalStyles.colors.Primary_Green}
            : item.status === 'Partial Paid'
            ? {backgroundColor: GlobalStyles.colors.Blue}
            : {backgroundColor: GlobalStyles.colors.Dark_Orange},
        ]}>
        <BaseText style={styles.statusBaseText}>
          {item?.payment_status || ''}
        </BaseText>
      </View>

      <BaseText style={styles.alignment}>
        Amount:  ₹{item?.amount || '0'}
      </BaseText>
      <BaseText style={styles.alignment}>
        Due Date:  {item?.due_date || ''}
      </BaseText>
      <BaseText style={styles.alignment}>
        Unpaid Amount:  ₹{item?.unpaid_amount || '0'}
      </BaseText>

      <View style={styles.paymentActions}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            flex: 1,
            marginRight: '60%',
            gap: 15,
          }}>
          <TouchableOpacity
            onPress={() => {
              setDocumentUri(item.receipt_url);
              setShowViewer(true);
            }}
            style={styles.iconCircle}>
            <Imagepath.EYE_BLUE_SVG />
          </TouchableOpacity>

          {/* <TouchableOpacity
            onPress={() =>
              downloadDoc(item?.receipt_url, `${item.payment_name}.pdf`)
            }
            style={styles.iconCircle}>
            <Imagepath.DOWNLOAD_BLUE_SVG />
          </TouchableOpacity> */}
        </View>

        {/* Optional Pay Now button (disabled logic) */}
        {/* 
        <TouchableOpacity
          style={[styles.payNowButton, styles.payNowDisabled]}
          disabled={item.status === 'Paid'}>
          <BaseText
            style={{
              color: item.status === 'Paid' ? '#999' : '#000',
              fontWeight: '500',
              textAlign: 'center',
            }}>
            Pay Now
          </BaseText>
        </TouchableOpacity> 
        */}
      </View>
    </View>
  );

  const applicantDataArray = bookingDetails?.booking_data?.applicants || [];
  console.log(applicantDataArray);

  const documents = SapDocumentList?.BookingDocumentListSet?.BookingDocumentList || [];

  const formatIndianAmount = (amountStr: string): string => {
    if (!amountStr) return '0';

    // Remove commas and parse to float
    const num = parseFloat(amountStr.replace(/,/g, ''));

    if (isNaN(num)) return amountStr;
    console.log(amountStr);

    if (num >= 10000000) {
      return `${(num / 10000000).toFixed(2)} Cr`;
    } else if (num >= 100000) {
      return `${(num / 100000).toFixed(2)} L`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(2)} K`;
    } else {
      return num.toString();
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      style={{flex: 1}}>
      <View style={{flex: 1}}>
        <BackButton onPress={() => navigation.goBack()} />
        <DocumentViewerWeb
          modalVisible={showViewer}
          selectedDocumentUrl={documentUri}
          onClose={() => setShowViewer(false)}
        />

        <ScrollView 
          style={styles.container}
          contentContainerStyle={{paddingBottom: 100}}
          showsVerticalScrollIndicator={true}
          keyboardShouldPersistTaps="handled">
          <BaseTextBold style={styles.projectTitle}>
            {bookingDetails?.booking_data?.project}
          </BaseTextBold>
          <BaseText style={styles.bookingId}>
            Booking ID: {bookingDetails?.booking_data?.booking_id}
          </BaseText>

          {/* Project/Unit Image */}
          {(bookingDetails?.booking_data?.project_image_url ||
            bookingDetails?.booking_data?.unit_image_url) && (
            <View style={styles.projectImageContainer}>
              <SmartImage
                source={
                  bookingDetails?.booking_data?.project_image_url ||
                  bookingDetails?.booking_data?.unit_image_url ||
                  ''
                }
                style={styles.projectImage}
                showLoader={true}
                useDataUrl={false}
                onLoad={() =>
                  console.log('Project/Unit image loaded successfully')
                }
                onError={error =>
                  console.error('Project/Unit image failed to load:', error)
                }
              />
            </View>
          )}

          {applicantDataArray.map((applicant: any, index: number) => (
            <ApplicantCard
              key={index}
              data={applicant}
              label={applicant?.role}
              name={applicant?.name ? applicant?.name : '-'}
              icon={
                index % 2 === 0
                  ? Imagepath.BLUE_PERSON_SVG
                  : Imagepath.ORANGE_PERSON_SVG
              }
            />
          ))}
          <View style={styles.infoCard}>
            <View style={styles.tabsContainer}>
              {['Booking Details', 'Documents', 'Payment Plan'].map(renderTab)}
            </View>

            {activeTab === 'Booking Details' && (
              <View style={styles.detailsContainer}>
                <View style={styles.row}>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>
                      Booking Date:
                    </BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.booking_date
                        ? booking_details?.booking_date
                        : '-'}
                    </BaseText>
                  </View>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>
                      No. of car parks:
                    </BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.number_of_car_parks
                        ? booking_details?.number_of_car_parks
                        : '-'}
                    </BaseText>
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>Flat/Villa:</BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.flat_or_villa
                        ? booking_details?.flat_or_villa
                        : '-'}
                    </BaseText>
                  </View>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>
                      Property Value (GST Ex.):
                    </BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.property_value_gst_excluded
                        ? booking_details?.property_value_gst_excluded
                        : '-'}
                    </BaseText>
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>
                      Tower/Block/Villa:
                    </BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.tower_block_villa
                        ? booking_details?.tower_block_villa
                        : '-'}
                    </BaseText>
                  </View>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>
                      Other Charges (GST Ex.):
                    </BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.other_charges_gst_excluded
                        ? booking_details?.other_charges_gst_excluded
                        : '-'}
                    </BaseText>
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>Unit Type:</BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.unit_type
                        ? booking_details?.unit_type
                        : '-'}
                    </BaseText>
                  </View>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>Maintenance:</BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.maintenance
                        ? booking_details?.maintenance
                        : '-'}
                    </BaseText>
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>Unit Number:</BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.unit_number
                        ? booking_details?.unit_number
                        : '-'}
                    </BaseText>
                  </View>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>Corpus Fund:</BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.corpus_fund
                        ? booking_details?.corpus_fund
                        : '-'}
                    </BaseText>
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>Square Feet:</BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.square_feet
                        ? booking_details?.square_feet
                        : '-'}
                    </BaseText>
                  </View>
                  <View style={styles.column}>
                    <BaseTextBold style={styles.label}>
                      Legal & Documentation Charges:
                    </BaseTextBold>
                    <BaseText style={styles.value}>
                      {booking_details?.legal_documnetation_charges
                        ? booking_details?.legal_documnetation_charges
                        : '-'}
                    </BaseText>
                  </View>
                </View>
              </View>
            )}

{activeTab === 'Documents' && (
  <View style={styles.detailsContainer}>
    {(!documents || (Array.isArray(documents) && documents.length === 0)) ? (
      <EmptyList
        title="No Documents Yet"
        description="Your documents will appear here once available."
        SvgIcon={Imagepath.BOOKING_EMPTY_SCREEN}
        titleFont={14}
        subTitleFont={12}
      />
    ) : (
      (Array.isArray(documents) ? documents : [documents]).map((doc: any) => {
        const documentType = doc?.DocumentType;

        return (
          <View key={documentType} style={styles.docRow}>
            <BaseText style={styles.docTitle}>
              {doc?.FileName}
            </BaseText>

            <View style={styles.docIcons}>
              {loadingDocId === documentType ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  {colors.currentTheme === 'light' ? (
                    <Imagepath.ATTACHMENT_SVG onPress={() => handleToggle(doc)} />
                  ) : (
                    <Imagepath.Eye_D onPress={() => handleToggle(doc)} />
                  )}
                </>
              )}
            </View>
          </View>
        );
      })
    )}
  </View>
)}

            {activeTab === 'Payment Plan' && (
              <View style={styles.detailsContainer}>
                {/* Top 3 summary boxes */}
                <View style={styles.summaryRow}>
                  <View
                    style={[
                      styles.summaryBox,
                      {backgroundColor: GlobalStyles.colors.BlueCard},
                    ]}>
                    <BaseTextBold style={styles.summaryAmount}>
                      ₹
                      {bookingDetails?.booking_data?.payment_plan?.payment_summary
                        ?.total || '0'}
                    </BaseTextBold>
                    <BaseText style={styles.summarySubBaseText}>+GST</BaseText>
                    <BaseText style={styles.summaryLabel}>Total Amount</BaseText>
                  </View>
                  <View
                    style={[
                      styles.summaryBox,
                      {backgroundColor: GlobalStyles.colors.OrangeCard},
                    ]}>
                    <BaseTextBold style={styles.summaryAmount}>
                      ₹
                      {bookingDetails?.booking_data?.payment_plan?.payment_summary
                        ?.amount_due || '0'}
                    </BaseTextBold>
                    <BaseText style={styles.summarySubBaseText}>+GST</BaseText>
                    <BaseText style={styles.summaryLabel}>Amount Due</BaseText>
                  </View>
                  <View
                    style={[
                      styles.summaryBox,
                      {backgroundColor: GlobalStyles.colors.Primary_Green},
                    ]}>
                    <BaseTextBold style={styles.summaryAmount}>
                      ₹
                      {bookingDetails?.booking_data?.payment_plan?.payment_summary
                        ?.amount_paid || '0'}
                    </BaseTextBold>
                    <BaseText style={styles.summarySubBaseText}>+GST</BaseText>
                    <BaseText style={styles.summaryLabel}>Amount Paid</BaseText>
                  </View>
                </View>

                {/* Filters */}
                <View style={styles.filterRow}>
                  <FilterDropdown
                    style={styles.dropdown}
                    dropdownWrapperStyle={styles.dropdownWrapper}
                    options={['All', 'Paid', 'Partial Paid', 'Unpaid']}
                    selected={selectedMonth}
                    onSelect={val => setSelectedMonth(val)}
                    isIconRight={false}
                  />
                  <View style={styles.searchBox}>
                    {colors.currentTheme == 'dark' ? (
                      <Imagepath.Search_D />
                    ) : (
                      <Imagepath.SEARCH_SVG />
                    )}
                    <TextInput
                      placeholder="Search"
                      placeholderTextColor={GlobalStyles.colors.Dark_Grey}
                      style={styles.searchInput}
                      value={searchText}
                      onChangeText={Text => setSearchText(Text)}
                    />
                  </View>
                </View>

                {/* Coming Soon */}
                <View style={styles.comingSoonBanner}>
                  <BaseTextBold style={styles.comingSoonBaseText}>
                    Payment gateway “COMING SOON”
                  </BaseTextBold>
                </View>

                <FlatList
                  data={filteredPayments}
                  renderItem={renderItem}
                  keyExtractor={(item, index) => `pay_${index}`}
                  contentContainerStyle={[
                    styles.listContainer,
                    filteredPayments.length === 0 && styles.emptyListContainer,
                  ]}
                  ListEmptyComponent={
                    <EmptyList
                      title="No PaymentPlan Yet"
                      description="Your payment plan will appear here once available."
                      SvgIcon={Imagepath.PaymentInvoice}
                      titleFont={14}
                      subTitleFont={12}
                    />
                  }
                />
              </View>
            )}
          </View>
        </ScrollView>
        <DocumentViewerPdf
        modalVisible={modalVisible}
        selectedDocumentUrl={selectedDocumentUrl}
        onClose={() => setModalVisible(false)}
      />
      </View>
    </KeyboardAvoidingView>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
      paddingHorizontal: 16,
      paddingTop: 8,
      marginTop:'10%'
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    backBaseText: {
      fontSize: RFValue(14),
      marginLeft: 6,
      color: GlobalStyles.colors.Black,
    },
    projectTitle: {
      fontSize: RFValue(16),
      marginTop: wp('2'),
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    bookingId: {
      fontSize: RFValue(12),
      marginBottom: 20,
      marginTop: -5,
      color: colors.text1,
    },
    card: {
      backgroundColor: colors.bgcard,
      borderColor: colors.BorderColor,
      borderWidth: 1,
      borderRadius: 16,
      padding: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
      alignItems: 'center',
      elevation: 2,
      shadowColor: GlobalStyles.colors.ShadowColor,
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
    },
    cardLabel: {
      fontSize: RFValue(12),
      // marginBottom: 4,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    cardName: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginBottom: 8,
      marginTop: -wp('1.5')
    },
    detailsRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    detailsLink: {
      fontSize: RFValue(9),
      color: GlobalStyles.colors.Dark_Blue,
      marginRight: 8,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    cardIcon: {
      width: 80,
      height: 40,
      resizeMode: 'contain',
    },
    iconContainer: {
      alignItems: 'flex-end',
      justifyContent: 'flex-end',
      marginRight: 20,
    },
    tabsContainer: {
      flexDirection: 'row',
      backgroundColor: colors.bgcard,
      overflow: 'hidden',
      marginBottom: 16,
    },
    tabItem: {
      flex: 1,
      paddingVertical: 14,
      alignItems: 'center',
      borderBottomWidth: 0.4,
      // borderColor: '#eee',
      borderColor: colors.text2,
    },
    tabBaseText: {
      fontSize: RFValue(10),
      color: colors.text3,
      fontWeight: '400',
    },
    activeTabBaseText: {
      color: colors.text5,
      fontWeight: '600',
    },
    tabIndicator: {
      height: 3,
      backgroundColor: colors.text5,
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    docRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 18,
      borderBottomWidth: 0.7,
      borderBottomColor: GlobalStyles.colors.GrayShadow1,
    },
    docTitle: {
      fontSize: RFValue(12),
      color: colors.text1,
      fontWeight: '400',
      flex: 1,
    },
    docIcons: {
      flexDirection: 'row',
      alignItems: 'center',
      width: 86,
      justifyContent: 'flex-end',
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    summaryBox: {
      flex: 1,
      borderRadius: 8,
      paddingHorizontal: 5,
      paddingTop: 10,
      paddingBottom: 5,
      marginHorizontal: 4,
    },
    summaryAmount: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.White,
      left: 7,
    },
    summarySubBaseText: {
      fontSize: RFValue(10),
      color: GlobalStyles.colors.White,
      left: 7,
      top: 4,
    },
    summaryLabel: {
      fontSize: RFValue(10),
      color: GlobalStyles.colors.White,
      marginTop: 4,
      top: 8,
      marginBottom: 10,
    },
    filterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 0,
      gap: 12,
    },
    dropdownWrapper: {
      flex: 0.8,
    },
    dropdown: {
      backgroundColor: colors.bgcard,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: colors.BorderColor,
      flexDirection: 'row',
      paddingHorizontal: 16,
      height: 45,
      marginTop: '7%',
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.BorderColor,
      paddingVertical: 7,
      borderRadius: 30,
      paddingHorizontal: 16,
      flex: 1,
    },
    searchInput: {
      marginLeft: 8,
      flex: 1,
      padding: 0,
      color: colors.text1,
      fontSize: RFValue(16),
    },
    comingSoonBanner: {
      backgroundColor: GlobalStyles.colors.Yellow,
      padding: 8,
      borderRadius: 8,
      alignItems: 'center',
      marginBottom: 12,
      marginTop: 20,
    },
    comingSoonBaseText: {
      fontStyle: 'italic',
      fontWeight: 'bold',
    },
    paymentCard: {
      backgroundColor: colors.bgcard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.BorderColor,
    },
    paymentTitle: {
      fontSize: RFValue(16),
      marginBottom: 4,
      color: colors.text1,
    },
    paymentSub: {
      fontSize: RFValue(14),
      color: colors.text1,
      marginBottom: 6,
      top: 5,
      bottom: 10,
    },
    statusBadgePaid: {
      alignSelf: 'flex-start',
      backgroundColor: GlobalStyles.colors.Primary_Green,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginBottom: 6,
      top: 5,
    },
    statusBadgePartial: {
      alignSelf: 'flex-start',
      backgroundColor: GlobalStyles.colors.Blue,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginBottom: 6,
    },
    statusBaseText: {
      fontSize: RFValue(10),
      color: GlobalStyles.colors.White,
      paddingHorizontal: wp('2'),
    },
    paymentActions: {
      flexDirection: 'row',
      marginTop: 12,
      justifyContent: 'space-around',
    },
    iconCircle: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      padding: 10,
      borderRadius: 25,
      alignItems: 'center',
      justifyContent: 'center',
      height: 40,
      width: 40,
    },
    statusBadge: {
      alignSelf: 'flex-start',
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginBottom: 10,
      marginTop: 10,
    },
    payNowButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      // marginLeft: 'auto',
    },
    detailsContainer: {
      padding: 12,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    column: {
      flex: 1,
      paddingRight: 4,
    },
    label: {
      fontSize: RFValue(12),
      color: colors.text1,
      fontWeight: '500',
    },
    value: {
      fontSize: RFValue(12),
      fontWeight: '400',
      color: colors.text3,
      marginTop: 2,
      fontFamily: 'SF Pro',
    },
    infoCard: {
      backgroundColor: colors.bgcard,
      borderColor: colors.BorderColor,
      borderWidth: 1,
      borderRadius: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
      marginBottom: 16,
      elevation: 2,
      shadowColor: GlobalStyles.colors.ShadowColor,
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
      marginTop: wp('2')
    },
    alignment: {
      marginTop: 7,
      bottom: 10,
      color: colors.text1,
    },
    listContainer: {
      paddingBottom: 20,
    },
    emptyListContainer: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    projectImageContainer: {
      width: '100%',
      height: 150,
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: 16,
      backgroundColor: GlobalStyles.colors.White,
      elevation: 2,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
    },
    projectImage: {
      width: '100%',
      height: '100%',
    },
  });

export default BookingDetailsScreen;
