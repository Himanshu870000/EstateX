import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  AppState,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import BackButton from '../../ReusableComponents/BackButton';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {useNavigation} from '@react-navigation/native';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {useSelector} from 'react-redux';
import {getVisits, visitFeedback} from '../../redux/Slices/authSlice/thunk';
import {useAppDispatch} from '../../screens/SplashScreen';
import {
  updateCurrentFeedbackStatus,
  setActiveVisitTab,
} from '../../redux/Slices/authSlice/authSlice';
import CustomLoader from '../Common/CustomLoader';
import {ThemeContext} from '../../theme/ThemeProvider';

const FeedBack: React.FC = () => {
  const [ratings, setRatings] = useState<{[key: number]: string}>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [existingFeedback, setExistingFeedback] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {userInfo, visits, loading} = useSelector((state: any) => state?.user);
  const dispatch = useAppDispatch();
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  const currentFeedbackStatus = useSelector(
    (state: any) => state.user.currentFeedbackStatus,
  );
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  // Get upcoming visits to access the address
  const upcomingVisits = useSelector(
    (state: any) => state.user.visits?.visits?.visits?.upcoming,
  );

  // Get completed visits to access the address
  const completedVisits = useSelector(
    (state: any) => state.user.visits?.visits?.visits?.completed,
  );

  // Get the address from upcoming visits by matching the current visit ID
  const currentVisitData = upcomingVisits?.find(
    (visit: any) =>
      visit.visit_id ===
      visits?.current_visit?.visit_details?.visit_info?.visit_id,
  );

  // Get the address from completed visits by matching the current visit ID
  const completedVisitData = completedVisits?.find(
    (visit: any) =>
      visit.visit_id ===
      visits?.current_visit?.visit_details?.visit_info?.visit_id,
  );

  // Get address from current visit data - same logic as CompletedCard
  const getAddress = () => {
    // Get address from upcoming visits by matching the current visit ID
    if (currentVisitData?.address) {
      return currentVisitData.address;
    }

    // Fallback: try to get address from completed visits if not found in upcoming
    if (completedVisitData?.address) {
      return completedVisitData.address;
    }

    return 'Address Not Available';
  };

  // Use feedBackStatus directly from current_visit instead of Redux state
  const feedbackStatus =
    visits?.current_visit?.visit_details?.visit_info?.feedBackStatus ?? false;

  // Get current visit ID for existing feedback lookup
  const currentVisitId =
    visits?.current_visit?.visit_details?.visit_info?.visit_id;

  // Check for existing feedback when visits data changes
  useEffect(() => {
    if (visits?.submittedFeedBack && currentVisitId) {
      const existingFeedbackData = visits.submittedFeedBack.find(
        (feedback: any) => feedback.visit_Id === currentVisitId,
      );

      if (existingFeedbackData && feedbackStatus) {
        setExistingFeedback(existingFeedbackData);
        // Pre-populate ratings with existing feedback
        const existingRatings: {[key: number]: string} = {};
        existingRatings[1] = existingFeedbackData.rated_1?.toString() || '0';
        existingRatings[2] = existingFeedbackData.rated_2?.toString() || '0';
        existingRatings[3] = existingFeedbackData.rated_3?.toString() || '0';
        existingRatings[4] = existingFeedbackData.rated_4?.toString() || '0';
        existingRatings[5] = existingFeedbackData.rated_5?.toString() || '0';
        setRatings(existingRatings);
      } else {
        setExistingFeedback(null);
        setRatings({});
      }
    }
  }, [visits, feedbackStatus, currentVisitId]);

  // Check if form is complete
  const isFormComplete = () => {
    const totalQuestions = visits?.visitQueries?.length || 0;
    const providedRatings = Object.keys(ratings).length;
    return providedRatings >= totalQuestions;
  };

  const handleRating = (label: number, star: string) => {
    if (!feedbackStatus) {
      setRatings(prev => ({...prev, [label]: star}));
    }
  };

  const handleSubmit = async () => {
    // Check if all ratings are provided
    const totalQuestions = visits?.visitQueries?.length || 0;
    const providedRatings = Object.keys(ratings).length;

    if (providedRatings < totalQuestions) {
      Alert.alert(
        'Incomplete Feedback',
        'Please provide ratings for all questions before submitting.',
        [{text: 'OK', style: 'default'}],
      );
      return;
    }

    setIsSubmitting(true);

    const param: any = {
      Question_1_Rating__c: ratings[1] ? ratings[1] : '0',
      Rating_2__c: ratings[2] ? ratings[2] : '0',
      Rating_3__c: ratings[3] ? ratings[3] : '0',
      Rating_4__c: ratings[4] ? ratings[4] : '0',
      Rating_5__c: ratings[5] ? ratings[5] : '0',
      visitId: visits?.current_visit?.visit_details?.visit_info?.visit_id,
    };

    // console.log('🔍 Feedback - Submitting with params:', param);
    // console.log(
    //   '🔍 Feedback - Visit ID:',
    //   visits?.current_visit?.visit_details?.visit_info?.visit_id,
    //   );

    try {
      await dispatch(visitFeedback(param)).unwrap();
      dispatch(updateCurrentFeedbackStatus(true));
      const visitsParam = {
        visitId: '',
        userEmail: currentUser?.customerData?.matchedUser?.Email,
      };
      dispatch(getVisits(visitsParam));
      setIsSubmitting(false); // Hide the loader first
      setIsSubmitted(true); // Then show the success modal
    } catch (error) {
      console.error('Error submitting feedback:', error);
      // Re-enable button on error
      setIsSubmitting(false);
    }
  };

  const handleContinue = () => {
    setIsSubmitted(false);

    // Set active tab to Completed
    dispatch(setActiveVisitTab('Completed'));

    // Call getVisits to refresh the data
    const param = {
      visitId: '',
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };
    dispatch(getVisits(param));

    // Navigate back to drawer navigator with Visits screen
    navigation.navigate('DrawerNavigator', {screen: 'Visits'});
  };

  return (
    <View style={styles.mainContainer}>
      <BackButton onPress={() => navigation.goBack()} />
      {/* Show loader only when not submitting feedback to avoid UI conflicts */}
      {loading && !isSubmitting && <CustomLoader visible={loading} />}

      {/* Local submit loader that doesn't interfere with bottom button */}
      {isSubmitting && (
        <View style={styles.submitLoaderOverlay}>
          <View style={styles.submitLoaderContainer}>
            <ActivityIndicator
              size="large"
              color={GlobalStyles.colors.Dark_Blue}
            />
            <BaseText style={styles.submitLoaderText}>
              Submitting Feedback...
            </BaseText>
          </View>
        </View>
      )}
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingContainer}>
          <BaseTextBold style={styles.heading}>
            {feedbackStatus ? 'Your Feedback' : 'Feedback Form'}
          </BaseTextBold>
          {/* {feedbackStatus && (
            <View style={styles.submittedBadge}>
              <BaseTextBold style={styles.submittedBadgeText}>Submitted</BaseTextBold>
            </View>
          )} */}
        </View>
        <BaseText style={styles.paragraph}>
          {feedbackStatus
            ? 'Thank you for your feedback. Here is what you submitted:'
            : 'Your feedback is essential to help us continually improve our services. Please take a moment to share your thoughts with us.'}
        </BaseText>
        <BaseTextBold style={styles.subHeading}>Property Details</BaseTextBold>
        <Card>
          <View style={styles.row}>
            <View style={styles.buildingIcon}>
              <Imagepath.BUILDING_01_SVG width={100} height={100} />
            </View>
            <View style={styles.detailBaseTextContainer}>
              <BaseTextBold style={styles.detailBaseTextBold}>
                {visits?.current_visit?.visit_details?.property_name}
              </BaseTextBold>

              <View style={styles.iconRow}>
                <Imagepath.LOCATION_01_svg style={styles.inlineIcon} />
                <BaseText style={styles.detailBaseText}>
                  {getAddress()}
                </BaseText>
              </View>

              <View style={styles.iconRow}>
                <Imagepath.HOME_SVG style={styles.inlineIcon} />
                <BaseText style={styles.detailBaseText}>
                  {visits?.current_visit?.visit_details?.unit_details?.type}
                </BaseText>
              </View>
            </View>
          </View>
        </Card>

        {visits?.visitQueries.map((q: string, index: number) => (
          <View key={`query_${index}`} style={styles.queryBlock}>
            <View style={styles.queryRow}>
              <BaseTextBold style={styles.queryLabel}>
                {index + 1}.
              </BaseTextBold>
              <BaseText style={styles.queryValue}>{q}</BaseText>
            </View>
            <View style={styles.starRow}>
              {['1', '2', '3', '4', '5'].map((star: string) => {
                const currentRating = parseInt(ratings[index + 1]) || 0;
                let StarComponent;

                if (parseInt(star) <= currentRating) {
                  StarComponent = (
                    <Imagepath.FEEDBACK_STAR style={styles.starIcon} />
                  );
                } else if (
                  currentRating > 0 &&
                  parseInt(star) > currentRating
                ) {
                  StarComponent = (
                    <Imagepath.GREY_STAR style={styles.starIcon} />
                  );
                } else {
                  StarComponent = (
                    <Imagepath.BLACK_STAR style={styles.starIcon} />
                  );
                }

                return (
                  <TouchableOpacity
                    key={star}
                    onPress={() => handleRating(index + 1, star)}
                    disabled={feedbackStatus}>
                    {StarComponent}
                  </TouchableOpacity>
                );
              })}
              {feedbackStatus && (
                <BaseText style={styles.ratingText}>
                  Rating: {ratings[index + 1] || 0}/5
                </BaseText>
              )}
            </View>
          </View>
        ))}

        {feedbackStatus && (
          <View style={styles.feedbackSummary}>
            <BaseTextBold style={styles.summaryHeading}>
              Feedback Summary
            </BaseTextBold>
            <View style={styles.summaryRow}>
              <BaseText style={styles.summaryLabel}>Overall Rating:</BaseText>
              <BaseTextBold style={styles.summaryValue}>
                {Math.round(
                  Object.values(ratings).reduce(
                    (sum, rating) => sum + parseInt(rating || '0'),
                    0,
                  ) / 5,
                )}
                /5
              </BaseTextBold>
            </View>
          </View>
        )}

        <View style={{height: 80}} />
      </ScrollView>

      {!feedbackStatus && !isSubmitted && !isSubmitting && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={handleSubmit}
            style={[
              styles.submitButton,
              (isSubmitting || !isFormComplete()) && styles.disabledButton,
            ]}
            disabled={isSubmitting || !isFormComplete()}>
            {!isFormComplete() ? (
              <BaseTextBold
                style={[styles.submitBaseText, styles.disabledText] as any}>
                Submit
              </BaseTextBold>
            ) : (
              <BaseTextBold style={styles.submitBaseText}>Submit</BaseTextBold>
            )}
          </TouchableOpacity>
        </View>
      )}

      <GlassmorphismEffect
        showModal={isSubmitted && !isSubmitting}
        onPressBackDrop={handleContinue}>
        <FastImage
          source={Imagepath.SUCCESS_VISIT_GIF}
          style={{width: 80, height: 80, alignSelf: 'center', marginBottom: 20}}
        />
        <BaseTextBold style={styles.thankHeading}>
          Thanks for your Feedback!
        </BaseTextBold>
        <BaseText style={styles.thankSubBaseText}>
          Thank you for sharing your feedback with Ramky Estates.
        </BaseText>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}>
          <BaseTextBold style={styles.continueBaseText}>Continue</BaseTextBold>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </View>
  );
};

export default FeedBack;

const style = (colors: any) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Black
          : GlobalStyles.colors.Light_Grey,
    },
    container: {
      padding: 16,
      paddingBottom: 0,
    },
    headingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: wp('8'),
      marginBottom: 8,
    },
    heading: {
      fontSize: RFValue(18),
      flex: 1,
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    submittedBadge: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    submittedBadgeText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(10),
    },
    ratingText: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Dark_Blue,
      marginLeft: 12,
      alignSelf: 'center',
    },
    paragraph: {
      fontSize: RFValue(12),
      marginBottom: 16,
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    subHeading: {
      fontSize: RFValue(14),
      marginTop: 16,
      marginBottom: 8,
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: GlobalStyles.colors.White,
    },
    buildingIcon: {
      marginRight: 12,
      marginTop: 4,
    },
    detailBaseTextContainer: {
      flex: 1,
    },
    detailBaseTextBold: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Dark_Grey,
      marginBottom: 6,
    },
    iconRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    inlineIcon: {
      width: wp(16),
      height: hp(16),
      marginRight: 8,
      marginTop: 2,
    },
    detailBaseText: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Dark_Grey,
      marginBottom: 6,
    },
    queryBlock: {
      marginBottom: 20,
    },
    queryRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    queryLabel: {
      fontSize: RFValue(12),
      marginRight: 6,
      width: 20,
    },
    queryValue: {
      flex: 1,
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Dark_Grey,
    },
    starRow: {
      flexDirection: 'row',
      paddingLeft: 26,
      marginTop: 4,
    },
    starIcon: {
      width: wp(32),
      height: hp(32),
      marginRight: 8,
    },
    buttonContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: GlobalStyles.colors.White,
      padding: 16,
      borderTopWidth: 1,
      borderColor: GlobalStyles.colors.Light_Grey,
      alignItems: 'center',
    },
    submitButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: 12,
      paddingHorizontal: 32,
      borderRadius: 50,
      width: '100%',
      alignItems: 'center',
    },
    submitBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
    },
    disabledButton: {
      opacity: 0.6,
    },
    disabledText: {
      color: GlobalStyles.colors.Dark_Grey,
    },
    submitLoaderOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 80, // Leave space for bottom button
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 50,
    },
    submitLoaderContainer: {
      backgroundColor: GlobalStyles.colors.White,
      borderRadius: 12,
      padding: 24,
      alignItems: 'center',
      minWidth: 200,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
    submitLoaderText: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.Dark_Blue,
      marginTop: 12,
      textAlign: 'center',
    },
    thankHeading: {
      fontSize: RFValue(15),
      marginBottom: 0,
      color: GlobalStyles.colors.White,
    },
    thankSubBaseText: {
      fontSize: RFValue(12),
      textAlign: 'center',
      color: GlobalStyles.colors.White,
      marginBottom: 20,
    },
    continueButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: 10,
      paddingHorizontal: 85,
      borderRadius: 30,
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderWidth: 1,
    },
    continueBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(14),
    },
    feedbackSummary: {
      backgroundColor: GlobalStyles.colors.White,
      padding: 16,
      borderRadius: 12,
      marginTop: 20,
    },
    summaryHeading: {
      fontSize: RFValue(14),
      marginBottom: 12,
      color: GlobalStyles.colors.Dark_Blue,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    summaryLabel: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Dark_Grey,
    },
    summaryValue: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.Dark_Blue,
    },
  });
