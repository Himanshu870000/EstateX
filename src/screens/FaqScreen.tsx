import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BackButton from '../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import {useDispatch} from 'react-redux';
import {getFaqs} from '../redux/Slices/authSlice/thunk';
import FaqCategory from '../components/FAQType/FaqCategory';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import Billing from '../components/FAQType/Billing';
import Agreement from '../components/FAQType/Agreement';
import HomeLoan from '../components/FAQType/HomeLoan';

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
  const [faqsData, setFaqsData] = useState<{[key: string]: any[]}>({});
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = () => {
    dispatch(getFaqs())
      .unwrap()
      .then(response => {
        console.log('Fetched FAQs -->', response);
        if (response?.faqCategories) {
          setFaqsData(response.faqCategories);
        }
      })
      .catch(error => {
        console.error('Error fetching FAQs:', error);
      });
  };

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
    fontSize: 22,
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
    fontSize: 16,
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
    fontSize: 16,
    color: GlobalStyles.colors.Light_Gray,
    lineHeight: 22,
  },
});

export default FaqScreen;
