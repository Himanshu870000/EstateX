import React, {useState} from 'react';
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
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {userInfo, visits, loading} = useSelector(
    (state: AppState) => state?.user,
  );
  const dispatch = useAppDispatch();
  const currentUser = useSelector((state: AppState) => state.user?.userInfo);

  const handleRating = (label: number, star: string) => {
    setRatings(prev => ({...prev, [label]: star}));
  };

  const handleSubmit = () => {
    console.log(
      'Ratings submitted:',
      ratings,
      ratings[2],
      visits?.current_visit?.visit_details?.visit_info?.visit_id,
    );
    const param: any = {
      Question_1_Rating__c: ratings[1] ? ratings[1] : '0',
      Rating_2__c: ratings[2] ? ratings[2] : '0',
      Rating_3__c: ratings[3] ? ratings[3] : '0',
      Rating_4__c: ratings[4] ? ratings[4] : '0',
      Rating_5__c: ratings[5] ? ratings[5] : '0',
      visitId: visits?.current_visit?.visit_details?.visit_info?.visit_id,
    };
    dispatch(visitFeedback(param)).then(() => {
      const param = {
        visitId: '',
        userEmail: currentUser?.customerData?.matchedUser?.Email,
      };
      dispatch(getVisits(param));
    });
    setIsSubmitted(true);
  };

  const handleContinue = () => {
    setIsSubmitted(false);
    navigation.goBack();
  };

  return (
    <View style={styles.mainContainer}>
      <BackButton onPress={() => navigation.goBack()} />
      <CustomLoader visible={loading} />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>
        <BaseTextBold style={styles.heading}>Feedback Form</BaseTextBold>
        <BaseText style={styles.paragraph}>
          Your feedback is essential to help us continually improve our
          services. Please take a moment to share your thoughts with us.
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
                    onPress={() => handleRating(index + 1, star)}>
                    {StarComponent}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <View style={{height: 80}} />
      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <BaseTextBold style={styles.submitBaseText}>Submit</BaseTextBold>
        </TouchableOpacity>
      </View>

      <GlassmorphismEffect
        showModal={isSubmitted}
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
  heading: {
    fontSize: RFValue(18),
    marginBottom: 8,
    marginTop: 50,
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
});
