import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  AppState,
} from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BackButton from '../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import {useDispatch, useSelector} from 'react-redux';
import {useAppDispatch} from './SplashScreen';
import {getFaqs} from '../redux/Slices/authSlice/thunk';
import FaqCategory from '../components/FAQType/FaqCategory';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import Billing from '../components/FAQType/Billing';
import Agreement from '../components/FAQType/Agreement';
import HomeLoan from '../components/FAQType/HomeLoan';
import {AppDispatch} from '../redux/store';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const types = [
  'Billing',
  'Agreement',
  'Home Loan',
  'Construction',
  'Others',
] as const;
type FaqType = (typeof types)[number];

const FaqScreen: React.FC = () => {
  const [selectedType, setSelectedType] = useState<FaqType>('Billing');
  const faqs = useSelector((state: any) => state.user.faqs);
  const loading = useSelector((state: any) => state.user.loading);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const currentUser = useSelector((state: AppState) => state.user?.userInfo);

  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(getFaqs())
      .then(response => {
        console.log('Invoices fetched successfully:', response);
      })
      .catch(error => {
        console.error('Error fetching invoices:', error);
      });
  }, [dispatch, currentUser]);

  // Use faqs in rendering
  const renderContent = () => {
    switch (selectedType) {
      case 'Billing':
        return <Billing />;
      case 'Agreement':
        return <Agreement />;
      case 'Home Loan':
        return <HomeLoan />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>FAQs</Text>

        <View style={styles.row}>
          {types.map((type, index) => (
            <TouchableOpacity key={index} onPress={() => setSelectedType(type)}>
              <BaseTextBold
                style={[
                  styles.item,
                  selectedType === type && styles.activeItem,
                ]}>
                {type}
              </BaseTextBold>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.contentContainer}>{renderContent()}</View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  scrollContent: {
    padding: 16,
  },
  heading: {
    fontSize: RFValue(22),
    fontWeight: 'bold',
    marginBottom: 30,
    marginTop: 60,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    paddingBottom: 4,
    flexWrap: 'wrap',
  },
  item: {
    fontSize: RFValue(16),
    paddingBottom: 6,
    paddingHorizontal: 8,
    color:GlobalStyles.colors.Dark_Grey,
  },
  activeItem: {
    fontWeight: 'bold',
    borderBottomWidth: 2,
    borderBottomColor: GlobalStyles.colors.Dark_Blue,
    color: GlobalStyles.colors.Dark_Blue,
  },
  contentContainer: {
    marginTop: 24,
  },
  contentBaseText: {
    fontSize: RFValue(16),
    color: GlobalStyles.colors.Light_Gray,
    lineHeight: 22,
  },
});

export default FaqScreen;
