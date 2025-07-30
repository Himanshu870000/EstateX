import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  AppState,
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
import {updateCurrentFeedbackStatus, setActiveVisitTab} from '../../redux/Slices/authSlice/authSlice';
import CustomLoader from '../Common/CustomLoader';

const propertyDetails: string[] = [
  'Ramky One Odyssey',
  '2nd Phase, 4th cross, 16th Main Rd, KSRTC Layout, Karnataka 560009',
  '2 BHK',
];

type QueryItem = {
  label: number;
  value: string;
};

const query: QueryItem[] = [
  {
    label: 1,
    value:
      'How would you rate the overall condition and appearance of the property?',
  },
  {
    label: 2,
    value: 'Did the property meet your expectations based on the listing?',
  },
  {
    label: 3,
    value: 'Were you satisfied with the location and neighborhood?',
  },
  {
    label: 4,
    value:
      'Were your questions and concerns addressed adequately during the visit?',
  },
  {
    label: 5,
    value:
      'How likely are you to consider this property further or recommend it to others based on your visit experience?',
  },
];

const FeedBack: React.FC = () => {
  const [ratings, setRatings] = useState<{[key: number]: string}>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [existingFeedback, setExistingFeedback] = useState<any>(null);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {userInfo, visits, loading} = useSelector(
    (state: any) => state?.user,
  );
  const dispatch = useAppDispatch();
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  const currentFeedbackStatus = useSelector((state: any) => state.user.currentFeedbackStatus);

  // Use feedBackStatus directly from current_visit instead of Redux state
  const feedbackStatus = visits?.current_visit?.visit_details?.visit_info?.feedBackStatus ?? false;
  
  console.log('🔍 FeedBack - currentFeedbackStatus from Redux:', currentFeedbackStatus);
  console.log('🔍 FeedBack - feedBackStatus from current_visit:', feedbackStatus);
  console.log('🔍 FeedBack - visits data:', visits);

  // Get current visit ID for existing feedback lookup
  const currentVisitId = visits?.current_visit?.visit_details?.visit_info?.visit_id;
  console.log('🔍 FeedBack - currentVisitId:', currentVisitId);

  // Check for existing feedback when visits data changes
  useEffect(() => {
    console.log('🔍 FeedBack - useEffect triggered');
    console.log('🔍 FeedBack - visits?.submittedFeedBack:', visits?.submittedFeedBack);
    console.log('🔍 FeedBack - currentVisitId:', currentVisitId);
    console.log('🔍 FeedBack - feedbackStatus:', feedbackStatus);
    
    if (
      visits?.submittedFeedBack &&
      currentVisitId
    ) {
      const existingFeedbackData = visits.submittedFeedBack.find(
        (feedback: any) => feedback.visit_Id === currentVisitId
      );
      console.log('🔍 FeedBack - existingFeedbackData found:', existingFeedbackData);

      if (existingFeedbackData && feedbackStatus) {
        console.log('🔍 FeedBack - setting existing feedback ratings');
        setExistingFeedback(existingFeedbackData);
        // Pre-populate ratings with existing feedback
        const existingRatings: { [key: number]: string } = {};
        existingRatings[1] = existingFeedbackData.rated_1?.toString() || '0';
        existingRatings[2] = existingFeedbackData.rated_2?.toString() || '0';
        existingRatings[3] = existingFeedbackData.rated_3?.toString() || '0';
        existingRatings[4] = existingFeedbackData.rated_4?.toString() || '0';
        existingRatings[5] = existingFeedbackData.rated_5?.toString() || '0';
        setRatings(existingRatings);
        console.log('🔍 FeedBack - existing ratings set:', existingRatings);
      } else {
        console.log('🔍 FeedBack - no existing feedback or feedbackStatus is false');
        setExistingFeedback(null);
        setRatings({});
      }
    } else {
      console.log('🔍 FeedBack - no submittedFeedBack or currentVisitId');
    }
  }, [visits, feedbackStatus, currentVisitId]);

  const handleRating = (label: number, star: string) => {
    if (!feedbackStatus) {
      setRatings(prev => ({...prev, [label]: star}));
    }
  };

  const handleSubmit = () => {
    console.log('🔍 FeedBack - handleSubmit called');
    console.log('🔍 FeedBack - ratings submitted:', ratings);
    console.log('🔍 FeedBack - visit_id:', visits?.current_visit?.visit_details?.visit_info?.visit_id);
    
    const param: any = {
      Question_1_Rating__c: ratings[1] ? ratings[1] : '0',
      Rating_2__c: ratings[2] ? ratings[2] : '0',
      Rating_3__c: ratings[3] ? ratings[3] : '0',
      Rating_4__c: ratings[4] ? ratings[4] : '0',
      Rating_5__c: ratings[5] ? ratings[5] : '0',
      visitId: visits?.current_visit?.visit_details?.visit_info?.visit_id,
    };
    console.log('🔍 FeedBack - API params:', param);
    
    dispatch(visitFeedback(param)).then(() => {
      console.log('🔍 FeedBack - feedback submitted successfully, updating status to true');
      dispatch(updateCurrentFeedbackStatus(true));
      const param = {
        visitId: '',
        userEmail: currentUser?.customerData?.matchedUser?.Email,
      };
      dispatch(getVisits(param));
    });
    setIsSubmitted(true);
  };

  const handleContinue = () => {
    console.log('🔍 FeedBack - handleContinue called, navigating back to visits screen');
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
    navigation.navigate('DrawerNavigator', { screen: 'Visits' });
  };

  return (
    <View style={styles.mainContainer}>
      <BackButton onPress={() => navigation.goBack()} />
      <CustomLoader visible={loading} />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingContainer}>
          <BaseTextBold style={styles.heading}>
            {feedbackStatus ? 'Your Feedback' : 'Feedback Form'}
          </BaseTextBold>
          {feedbackStatus && (
            <View style={styles.submittedBadge}>
              <BaseTextBold style={styles.submittedBadgeText}>Submitted</BaseTextBold>
            </View>
          )}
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
                  {propertyDetails[1]}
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
            <BaseTextBold style={styles.summaryHeading}>Feedback Summary</BaseTextBold>
            <View style={styles.summaryRow}>
              <BaseText style={styles.summaryLabel}>Overall Rating:</BaseText>
              <BaseTextBold style={styles.summaryValue}>
                {Math.round(Object.values(ratings).reduce((sum, rating) => sum + parseInt(rating || '0'), 0) / 5)}/5
              </BaseTextBold>
            </View>
          </View>
        )}

        <View style={{height: 80}} />
      </ScrollView>

      {!feedbackStatus && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
            <BaseTextBold style={styles.submitBaseText}>Submit</BaseTextBold>
          </TouchableOpacity>
        </View>
      )}

      <GlassmorphismEffect
        showModal={isSubmitted && !feedbackStatus}
        modalHandler={handleContinue}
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

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  container: {
    padding: 16,
    paddingBottom: 0,
  },
  headingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 50,
    marginBottom: 8,
  },
  heading: {
    fontSize: RFValue(18),
    flex: 1,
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
    color: GlobalStyles.colors.Dark_Grey,
    marginBottom: 16,
  },
  subHeading: {
    fontSize: RFValue(14),
    marginTop: 16,
    marginBottom: 8,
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
  thankHeading: {
    fontSize: RFValue(17),
    marginBottom: 12,
    color: GlobalStyles.colors.White,
  },
  thankSubBaseText: {
    fontSize: RFValue(14),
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
