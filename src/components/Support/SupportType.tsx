import React, {useState, useCallback, useContext} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  FlatList,
  Platform,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import Imagepath from '../../Utils/imagepath';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {useDispatch, useSelector} from 'react-redux';
import {
  getSupportDetails,
  postSupportRating,
  raiseCaseAgain,
} from '../../redux/Slices/authSlice/thunk';
import {RootState, AppDispatch} from '../../redux/store';
import {useFocusEffect} from '@react-navigation/native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {ThemeContext} from '../../theme/ThemeProvider';
import EmptyList from '../../ReusableComponents/EmptyList';
import Dropdown from '../../ReusableComponents/DropDown';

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

const SupportType = ({filter}: any) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [showPreRateModal, setShowPreRateModal] = useState(false); // Only set to true on Rate us button click
  const [showRateModal, setShowRateModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [showThankYou, setShowThankYou] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<
    import('../../redux/Slices/authSlice/thunk').Complaint | null
  >(null);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);

    dispatch(
      getSupportDetails({
        userEmail: (userInfo as any)?.customerData?.matchedUser?.Email,
        filter: selectedMonth.toUpperCase().replace(/\s+/g, '_'),
      }),
    ).finally(() => {
      setRefreshing(false); // stop loader once API call completes
    });
  }, [dispatch, userInfo, selectedMonth]);

  const dispatch: AppDispatch = useDispatch();
  const {
    supportData,
    supportLoading,
    supportError,
    supportRating,
    supportRatingLoading,
    raiseCaseAgainLoading,
    raiseCaseAgainError,
    userInfo,
  } = useSelector((state: RootState) => state.user);
  const [selectedMonth, setSelectedMonth] = useState('This Month');

  const filterOptions = ['Today', 'This Week', 'This Month', 'This Year'];

  useFocusEffect(
    useCallback(() => {
      dispatch(
        getSupportDetails({
          userEmail: (userInfo as any)?.customerData?.matchedUser?.Email,
          filter: selectedMonth
            .toUpperCase() // "THIS WEEK"
            .replace(/\s+/g, '_'),
        }),
      );
    }, [dispatch, selectedMonth]),
  );

  if (supportLoading) return renderShimmer();
  if (supportError) return <BaseText>Error: {supportError}</BaseText>;

  const complaints: import('../../redux/Slices/authSlice/thunk').Complaint[] =
    supportData?.supportDetails.complaints || [];

  const handleStarPress = (index: number) => {
    setSelectedRating(index);
  };

  // Render custom stars for the rating modal
  const renderCustomStars = () => (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map(star => (
        <TouchableOpacity key={star} onPress={() => handleStarPress(star)}>
          {selectedRating >= star ? (
            <Imagepath.YELLOW_STAR style={styles.starIcon} />
          ) : (
            <Imagepath.STAR_SVG style={styles.starIcon} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  // Show custom stars for the rating in support card
  const showCustomStars = (rating: number) => (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map(star =>
        rating >= star ? (
          <Imagepath.YELLOW_STAR
            key={star}
            style={styles.starIcon}
            height={20}
            width={20}
          />
        ) : (
          <Imagepath.STAR_SVG
            key={star}
            style={styles.starIcon}
            height={20}
            width={20}
          />
        ),
      )}
    </View>
  );

  const openRatingModal = (
    complaint: import('../../redux/Slices/authSlice/thunk').Complaint,
  ) => {
    setSelectedComplaint(complaint);
    setShowPreRateModal(true);
  };

  // Submit rating handler
  const handleSubmitRating = async () => {
    if (selectedComplaint && selectedRating > 0) {
      try {
        // Prevent multiple submissions
        setIsSubmittingRating(true);
        // console.log('selectedComplaint', selectedComplaint);
        const response = await dispatch(
          postSupportRating({
            CaseId: selectedComplaint.caseId,
            rating: selectedRating.toString(),
          }),
        ).unwrap();

        // Show thank you message
        setShowThankYou(true);

        // Refresh support data after successful rating
        if (userInfo?.customerData?.matchedUser?.Email) {
          dispatch(
            getSupportDetails({
              userEmail: userInfo.customerData.matchedUser.Email,
              filter: selectedMonth.toUpperCase().replace(/\s+/g, '_'),
            }),
          );
        }
      } catch (error) {
        console.error('Error submitting rating:', error);
        // Re-open modal on error
        setRatingModalVisible(true);
      } finally {
        setIsSubmittingRating(false);
      }
    }
  };

  return (
    <>
      <View style={styles.container}>
        <Dropdown
          options={filterOptions}
          selected={selectedMonth}
          onSelect={val => setSelectedMonth(val)}
        />
        <FlatList
          data={complaints}
          showsVerticalScrollIndicator={false}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{paddingVertical: '14%', paddingTop: 20}} // padding instead of margin
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2196F3']} // Android spinner color
              tintColor="#2196F3" // iOS spinner color
            />
          }
          renderItem={({item}) => {
            const rating = Number((item as any).rating_given);
            return (
              <Card>
                <View style={styles.headerRow}>
                  <Imagepath.SUPPORT_SVG />
                  <View style={styles.titleContainer}>
                    <View style={styles.titleRow}>
                      <BaseTextBold style={styles.title}>
                        {item.type}
                      </BaseTextBold>
                      <View
                        style={[
                          styles.statusBadge,
                          item.status === 'Resolved' || item.status === 'Closed'
                            ? styles.resolved
                            : styles.pending,
                        ]}>
                        <BaseTextBold style={styles.statusBaseText}>
                          {item.status}
                        </BaseTextBold>
                      </View>
                    </View>
                    <BaseText style={styles.id}>{item.id}</BaseText>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <BaseText style={styles.label}>Description: </BaseText>
                  <BaseText style={styles.description}>
                    {item.description || '-'}
                  </BaseText>
                </View>

                <View style={styles.infoRow}>
                  <BaseText style={styles.label}>Created Date: </BaseText>
                  <BaseText style={styles.date}>{item.created_date}</BaseText>
                </View>

                {item.status === 'Closed' && (!rating || rating === 0) ? (
                  <TouchableOpacity
                    style={styles.rateUsButton}
                    onPress={() => openRatingModal(item)}
                    activeOpacity={0.8}>
                    <BaseTextBold style={styles.rateUsButtonText}>
                      Rate us
                    </BaseTextBold>
                  </TouchableOpacity>
                ) : null}

                {item.status === 'Closed' && rating > 0 ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginTop: Platform.OS === 'ios' ? '2%' : '0%',
                    }}>
                    <BaseText style={styles.rateUsButtonText}>
                      Ratings:-
                    </BaseText>
                    {showCustomStars(rating)}
                  </View>
                ) : null}
              </Card>
            );
          }}
          // ✅ This adds spacing between cards
          ItemSeparatorComponent={() => <View style={{height: 16}} />}
          ListEmptyComponent={
            <EmptyList
              title="No Support Requests Yet"
              description="Need help with bookings or documents? Raise a request."
              SvgIcon={Imagepath.SUPPORT_NO_DATA}
            />
          }
        />

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('ServiceRequest')}>
          <BaseText style={styles.buttonBaseText}>Raise a Request</BaseText>
        </TouchableOpacity>
      </View>

      {/* Modals rendered outside the main container for proper overlay positioning */}
      <GlassmorphismEffect
        showModal={showPreRateModal}
        onPressBackDrop={() => setShowPreRateModal(false)}>
        <View style={styles.closeButtonContainer}>
          <TouchableOpacity
            onPress={() => setShowPreRateModal(false)}
            style={styles.closeButtonTouchable}>
            <Imagepath.CLOSE_SVG height={20} width={20} />
          </TouchableOpacity>
        </View>

        <BaseText style={styles.modalTitle}>
          Are you happy with the solution?
        </BaseText>
        <BaseText style={styles.modalSubtitle}>
          Continue to close the ticket.
        </BaseText>

        {raiseCaseAgainError && (
          <BaseText style={styles.errorText}>{raiseCaseAgainError}</BaseText>
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[
              styles.raiseButton,
              raiseCaseAgainLoading && styles.disabledButton,
            ]}
            onPress={async () => {
              if (selectedComplaint) {
                // Clear any previous errors

                try {
                  await dispatch(
                    raiseCaseAgain({
                      caseId: selectedComplaint.caseId,
                    }),
                  ).unwrap();
                  // console.log('Case raised again successfully');

                  // Show success modal
                  setShowSuccessModal(true);

                  // Close the pre-rate modal
                  setShowPreRateModal(false);
                } catch (error) {
                  console.error('Error raising case again:', error);
                  // Keep modal open to show error message
                }
              }
            }}
            disabled={raiseCaseAgainLoading}>
            <BaseTextBold style={styles.blueBaseText}>
              {raiseCaseAgainLoading ? 'Raising...' : 'Raise Again'}
            </BaseTextBold>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.continueButton]}
            onPress={() => {
              setShowPreRateModal(false);
              setShowThankYou(false);
              setSelectedRating(0);
              setRatingModalVisible(true);
            }}>
            <BaseTextBold style={styles.whiteBaseText}>Continue</BaseTextBold>
          </TouchableOpacity>
        </View>
      </GlassmorphismEffect>

      {/* Modal 2: Rating Modal */}
      <GlassmorphismEffect
        showModal={ratingModalVisible}
        modalWidth={'95%'}
        onPressBackDrop={() => setRatingModalVisible(false)}>
        {!showThankYou ? (
          <>
            <View style={styles.closeButtonContainer}>
              <TouchableOpacity
                onPress={() => setRatingModalVisible(false)}
                style={styles.closeButtonTouchable}>
                <Imagepath.CLOSE_SVG height={20} width={20} />
              </TouchableOpacity>
            </View>
            <BaseText style={styles.modalTitle}>Rate Us</BaseText>
            <BaseText style={styles.modalSubtitle}>Help us improve.</BaseText>
            <BaseText style={styles.modalNote}>We are here for you.</BaseText>

            <View style={styles.starsContainer}>{renderCustomStars()}</View>

            <TouchableOpacity
              style={[
                styles.blueButton,
                isSubmittingRating && styles.disabledButton,
              ]}
              onPress={handleSubmitRating}
              disabled={isSubmittingRating || supportRatingLoading}>
              <BaseTextBold style={styles.whiteBaseText}>
                {isSubmittingRating || supportRatingLoading
                  ? 'Submitting...'
                  : 'Submit'}
              </BaseTextBold>
            </TouchableOpacity>
          </>
        ) : (
          supportRating && (
            <View style={{justifyContent: 'center', alignItems: 'center'}}>
              <FastImage
                source={Imagepath.THUMB_GIF}
                style={styles.thankGif}
                resizeMode={FastImage.resizeMode.contain}
              />
              <BaseText style={styles.thankTitle}>
                {'Thank you for rating us!'}
              </BaseText>
              <BaseText style={styles.thankMessage}>
                We appreciate you taking the time to share your thoughts.
              </BaseText>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setRatingModalVisible(false)}>
                <BaseTextBold style={styles.closeButtonBaseText}>
                  Close
                </BaseTextBold>
              </TouchableOpacity>
            </View>
          )
        )}
      </GlassmorphismEffect>

      {/* Success Modal for Raise Case Again */}
      <GlassmorphismEffect
        showModal={showSuccessModal}
        modalHeight={wp('100')}
        modalWidth={wp('100')}
        onPressBackDrop={() => setShowSuccessModal(false)}>
        <FastImage
          source={Imagepath.APPROVED_GIF}
          style={{width: 80, height: 80, alignSelf: 'center', marginBottom: 20}}
        />
        <BaseTextBold style={styles.successBaseText}>
          {'Your request has been raised successfully!'}
        </BaseTextBold>
        <BaseText style={styles.modalDescription}>
          We have received your service request and it is now being reviewed by
          our team. Thank you for contacting Ramky Estates.
        </BaseText>
        <TouchableOpacity
          onPress={() => {
            setShowSuccessModal(false);
            // Call getSupportDetails when closing the success modal
            dispatch(
              getSupportDetails({
                userEmail: (userInfo as any)?.customerData?.matchedUser?.Email,
                filter: selectedMonth.toUpperCase().replace(/\s+/g, '_'),
              }),
            );
          }}
          style={styles.successModalButton}>
          <BaseTextBold style={styles.successModalButtonText}>
            Close
          </BaseTextBold>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </>
  );
};

export default SupportType;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Black
          : GlobalStyles.colors.Light_Grey,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    titleContainer: {
      marginLeft: 12,
      flex: 1,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    title: {
      fontSize: RFValue(14),
      flex: 1,
      color: colors.text1,
    },
    id: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginTop: '-3%',
    },
    infoRow: {
      flexDirection: 'row',
      marginTop: Platform.OS === 'ios' ? '2%' : '0%',
    },
    label: {
      fontSize: RFValue(12),
      fontWeight: '600',
      color: colors.text2,
    },
    description: {
      fontSize: RFValue(12),
      color: colors.text3,
    },
    date: {
      fontSize: RFValue(12),
      color: colors?.currentTheme === 'dark' ? '#EBEAEA' : colors.text3,
      fontFamily: Platform.OS === 'ios' ? 'SF Pro' : 'sans-serif',
      marginTop: '1%',
    },
    statusBadge: {
      paddingHorizontal: 20,
      paddingVertical: Platform.OS === 'ios' ? 10 : 1,
      borderRadius: 50,
      alignSelf: 'flex-start',
    },
    resolved: {
      backgroundColor: '#22c55e',
    },
    pending: {
      backgroundColor: '#f97316',
    },
    statusBaseText: {
      color: colors.white,
      fontSize: RFValue(10),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    rateButton: {
      marginTop: 12,
      alignSelf: 'center',
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: 8,
      paddingHorizontal: 110,
      borderRadius: 50,
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderWidth: 1,
    },
    rateButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(12),
      fontWeight: '700',
    },
    button: {
      position: 'absolute',
      bottom: 1,
      left: 1,
      right: 1,
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: Platform.OS === 'ios' ? 15 : 10,
      borderRadius: 50,
      alignItems: 'center',
      elevation: 5,
    },
    buttonBaseText: {
      color: colors.white,
      fontSize: RFValue(14),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    modalTitle: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(18),
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: 16,
      marginTop: 10,
    },
    modalSubtitle: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(16),
      marginBottom: 8,
      textAlign: 'center',
      fontWeight: '500',
    },
    modalNote: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      marginBottom: 24,
      textAlign: 'center',
      fontWeight: '400',
    },
    actionRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10,
    },
    actionButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: 5,
    },
    blueButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingHorizontal: 100,
      paddingVertical: 14,
      borderRadius: 50,
      marginTop: 0,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 200,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    disabledButton: {
      opacity: 0.6,
      backgroundColor: GlobalStyles.colors.Light_Grey,
    },
    whiteButton: {
      backgroundColor: colors.bgcard,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    blueBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(14),
      fontWeight: '600',
    },
    whiteBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: '600',
    },
    starsContainer: {
      marginBottom: 32,
      alignItems: 'center',
    },
    starsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    starIcon: {
      marginHorizontal: 8,
      width: RFValue(32),
      height: RFValue(32),
    },
    thankGif: {
      width: 80,
      height: 80,
      marginBottom: 20,
    },
    thankTitle: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(18),
      fontWeight: '600',
      marginBottom: 8,
      textAlign: 'center',
    },
    thankMessage: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(12),
      textAlign: 'center',
      marginBottom: 20,
    },
    closeButtonContainer: {
      width: '100%',
      alignItems: 'flex-end',
      marginRight: 30,
      marginBottom: 8,
    },
    closeButtonTouchable: {
      padding: 8,
      borderRadius: 20,
      width: '100%',
      // backgroundColor: 'rgba(255, 255, 255, 0.2)',
      // borderWidth: 1,
      // borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    closeButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingHorizontal: 100,
      paddingVertical: 10,
      borderRadius: 20,
      width: '90%',
      // width: '90%',
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
    },
    closeButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontWeight: 'bold',
      fontSize: RFValue(13),
    },
    continueButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingHorizontal: 30,
      paddingVertical: 5,
      borderRadius: 50,
      left: 10,
      top: 30,
      marginBottom: 30,
    },
    raiseButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingHorizontal: 20,
      paddingVertical: 5,
      borderRadius: 50,
      right: 10,
      top: 30,
      marginBottom: 30,
    },
    rateUsButton: {
      marginTop: 16,
      alignSelf: 'center',
      backgroundColor: colors.white,
      paddingVertical: 8,
      borderRadius: 24,
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderWidth: 1,
      width: '100%',
      alignItems: 'center',
      marginBottom: 0,
      justifyContent: 'center',
      minHeight: 40,
    },
    rateUsButtonText: {
      color: colors.Sky_Blue,
      fontSize: RFValue(12),
      fontWeight: '700',
      textAlign: 'center',
      fontFamily: Platform.OS === 'ios' ? 'SF Pro' : 'sans-serif',
      lineHeight: 20,
      letterSpacing: 0,
    },
    errorText: {
      color: 'red',
      fontSize: RFValue(12),
      textAlign: 'center',
      marginBottom: 16,
    },

    loadingText: {
      color: colors.primary,
      fontSize: RFValue(10),
      textAlign: 'center',
      fontStyle: 'italic',
    },
    successBaseText: {
      fontSize: RFValue(16),
      textAlign: 'center',
      marginBottom: 2,
      color: GlobalStyles.colors.White,
    },
    modalDescription: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.White,
      marginBottom: 20,
      textAlign: 'center',
      paddingHorizontal: 25,
    },
    successModalButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: 8,
      paddingHorizontal: 90,
      borderRadius: 50,
      alignSelf: 'center',
      width: '90%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    successModalButtonText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(14),
    },
  });
