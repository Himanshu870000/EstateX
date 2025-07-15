import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  LayoutAnimation,
  UIManager,
  Platform,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import {useDispatch, useSelector} from 'react-redux';
import {getFaqs} from '../redux/Slices/authSlice/thunk';
import {AppDispatch} from '../redux/store';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BackButton from '../ReusableComponents/BackButton';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import Imagepath from '../Utils/imagepath';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FaqScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const faq = useSelector((state: any) => state.user?.faqs);
  const faqs = faq?.faqCategories || {};
  const sortedKeys = Object.keys(faqs).sort();
  const [selectedTab, setSelectedTab] = useState<string>(sortedKeys[0] || '');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    dispatch(getFaqs()).finally(() => setLoading(false));
  }, [dispatch]);

  const handleExpand = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  const renderTabItem = ({item}: {item: string}) => (
    <TouchableOpacity
      onPress={() => {
        setSelectedTab(item);
        setExpandedIndex(null);
      }}>
      <BaseTextBold
        style={[styles.tabItem, selectedTab === item && styles.activeTabItem]}>
        {item}
      </BaseTextBold>
    </TouchableOpacity>
  );

  const renderShimmer = () => (
    <View>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={{
            marginHorizontal: 20,
            marginBottom: 16,
            height: 200,
            borderRadius: 8,
            width: '90%',
          }}
          shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
        />
      ))}
    </View>
  );

  const renderEmptyComponent = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Imagepath.BOOKING_EMPTY_SCREEN />
        <BaseTextBold style={styles.emptyText}>No FAQs Yet</BaseTextBold>
        <BaseText>
          No questions found under <BaseTextBold>{selectedTab}</BaseTextBold>{' '}
          tab.
        </BaseText>
      </View>
    );
  };

  const renderFaqItem = ({item, index}: {item: any; index: number}) => {
    const isExpanded = expandedIndex === index;

    return (
      <View style={styles.contentContainer}>
        <TouchableOpacity
          onPress={() => handleExpand(index)}
          activeOpacity={0.9}
          style={[styles.card, isExpanded && styles.activeCard]}>
          <View style={styles.questionRow}>
            <BaseText
              style={[
                styles.questionText,
                isExpanded && styles.activeQuestion,
              ]}>
              {item.question}
            </BaseText>

            <View style={styles.icon}>
              {isExpanded ? (
                <Imagepath.DOWN_ARROW_WHITE_SVG />
              ) : (
                <Imagepath.DOWN_ARROW_BLACK_SVG />
              )}
            </View>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.answerBox}>
            <BaseText style={styles.answerText}>{item.answer}</BaseText>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />

      <FlatList
        key={selectedTab}
        data={loading ? [] : faqs[selectedTab] || []}
        renderItem={renderFaqItem}
        keyExtractor={(item, index) => `faq-${index}`}
        ListHeaderComponent={
          <View style={styles.scrollContent}>
            <Text style={styles.heading}>FAQs</Text>
            <FlatList
              data={sortedKeys}
              renderItem={renderTabItem}
              keyExtractor={(item, index) => `tab-${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabRow}
            />
            <View style={styles.contentContainer} />
          </View>
        }
        ListEmptyComponent={loading ? renderShimmer : renderEmptyComponent}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  scrollContent: {
    padding: 10,
  },
  heading: {
    fontSize: RFValue(22),
    fontWeight: 'bold',
    marginBottom: '8%',
    marginTop: '17%',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 24,
    borderBottomColor: 'gray',
    borderBottomWidth: 0.2,
  },
  item: {
    fontSize: RFValue(16),
    paddingBottom: 6,
    paddingHorizontal: 4,
    color: GlobalStyles.colors.Dark_Grey,
  },
  activeTabItem: {
    color: GlobalStyles.colors.Dark_Blue,
    borderBottomWidth: 3,
    borderBottomColor: GlobalStyles.colors.Dark_Blue,
  },
  contentContainer: {
    marginTop: 10,
    marginHorizontal: '1%',
  },
  card: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
    elevation: 2,
    shadowColor: GlobalStyles.colors.Black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
  },

  activeCard: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
  },
  questionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  questionText: {
    fontSize: 15,
    color: '#000',
    flex: 1, // Ensures text doesn't push icon out
  },

  icon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeQuestion: {
    color: '#ffffff',
  },
  answerBox: {
    backgroundColor: GlobalStyles.colors.Light_Blue,
    padding: 14,
    borderRadius: 10,
    marginTop: 6,
    marginBottom: 12,
    elevation: 2,
    shadowColor: GlobalStyles.colors.Black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
  },
  answerText: {
    fontSize: 15,
    color: GlobalStyles.colors.Black,
    lineHeight: 20,
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    // contentBaseText: {
    //   fontSize: RFValue(16),
    //   color: GlobalStyles.colors.Light_Gray,
    //   lineHeight: 22,
    // },
  },
});

export default FaqScreen;
