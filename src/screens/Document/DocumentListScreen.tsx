import React, {useContext,useCallback, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  Platform,
  RefreshControl,
  Alert,
} from 'react-native';
import DocumentCard from '../../components/DocumentCard';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import BackButton from '../../ReusableComponents/BackButton';
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {useDispatch, useSelector} from 'react-redux';
import {AppDispatch} from '../../redux/store';
import {getDocuments} from '../../redux/Slices/authSlice/thunk';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import {RFValue} from 'react-native-responsive-fontsize';
import { ThemeContext } from '../../theme/ThemeProvider';

type DocumentItem = {
  project_id: string;
  project_name: string;
  document_types: string[];
};

const DocumentListScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: any) => state.user?.userInfo);

  const {documents} = useSelector((state: any) => state.user);
  const [loading, setLoading] = useState(true);
  const { colors } = useContext(ThemeContext);
  const [refreshing, setRefreshing] = useState(false);

  const styles = style(colors);

  const fetchDocuments = useCallback(async () => {
    // console.log('📌 DocumentListScreen: Fetching documents (OPTIMIZED)');
    setLoading(true);
    const params = {
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };
    
    try {
      await dispatch(getDocuments(params)).unwrap();
      // console.log('✅ DocumentListScreen: Documents fetched successfully');
    } catch (error: any) {
      console.error('❌ DocumentListScreen: Documents fetch failed:', error);
      const docsAny: any = documents as any;
      const sapIdHint = (docsAny?.projects?.[0]?.SapId) ||
        (docsAny?.projects?.[0]?.booking_id) ||
        (docsAny?.projects?.[0]?.project_id);
      Alert.alert(
        'SAP Error',
        `Unable to fetch document data from SAP.${sapIdHint ? `\nSapId: ${sapIdHint}` : ''}\nPlease try again later or contact support.`,
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch, currentUser]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDocuments();
    setRefreshing(false);
  };

  const renderShimmer = () => (
    <View style={styles.shimmerWrapper}>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={styles.shimmer}
          shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
        />
      ))}
    </View>
  );

  // console.log('documents ---->', documents);

  const renderEmptyComponent = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Imagepath.BOOKING_EMPTY_SCREEN />
        <BaseTextBold style={styles.emptyText}>No Documents Yet</BaseTextBold>
        <BaseText>Your documents will appear here once available.</BaseText>
      </View>
    );
  };

  const renderItem = ({item, index}: {item: DocumentItem; index: number}) => {
    return (
      <View style={styles.cardWrapper}>
        <DocumentCard
          title={item?.project_name}
          subtitle={item?.document_types?.join(', ')}
          onPress={() =>
            navigation.navigate('DocumentDetailList', {item: item} as any)
          }
          imageType={index % 2 === 0 ? 'doc1' : 'doc2'}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <BaseTextBold style={styles.headerBaseText}>Documents</BaseTextBold>
      </View>

      {loading ? (
        renderShimmer()
      ) : (
        <FlatList
          data={documents?.projects}
          keyExtractor={(item: DocumentItem) => item.project_id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyComponent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2196F3']} // Android spinner color
              tintColor={'#2196F3'} // iOS spinner color
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

export default DocumentListScreen;

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.Light_Grey,
  },
  header: {
    paddingTop: '7%',
    // paddingBottom: 8,
    paddingHorizontal: 20,
  },
  headerBaseText: {
    fontSize: RFValue(20),
    marginTop: '6%',
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  scrollContent: {
    paddingHorizontal: 0,
    paddingTop: 8,
    paddingBottom: 24,
  },
  cardWrapper: {
    paddingHorizontal: 5,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  shimmerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  shimmer: {
    height: 120,
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
  },
  emptyContainer: {
    marginTop: 80,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 18,
    marginTop: 16,
    marginBottom: 8,
    color: GlobalStyles.colors.Black,
  },
});
