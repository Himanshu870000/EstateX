/* eslint-disable react/no-unstable-nested-components */
import React, {useContext, useCallback, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  RefreshControl,
} from 'react-native';
import BackButton from '../../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import {useDispatch, useSelector} from 'react-redux';
import {AppDispatch} from '../../redux/store';
import {getBlogs} from '../../redux/Slices/authSlice/thunk';
import Imagepath from '../../Utils/imagepath';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import SmartImage from '../../components/Common/SmartImage';
import {ThemeContext} from '../../theme/ThemeProvider';

const BlogList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch<AppDispatch>();
  const {blogs} = useSelector((state: any) => state.user);
  const [loading, setLoading] = useState(true);
  const {colors} = useContext(ThemeContext);
  const [refreshing, setRefreshing] = useState(false);

  const styles = style(colors);
  // console.log('blogs--->', blogs);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);

    const day = date.toLocaleDateString('en-GB', {day: 'numeric'});
    const month = date.toLocaleDateString('en-GB', {month: 'long'});
    const year = date.toLocaleDateString('en-GB', {year: 'numeric'});

    return `${day} ${month}, ${year}`;
  };

  const fetchBlogs = useCallback(() => {
    setLoading(true);
    return dispatch(getBlogs()).finally(() => setLoading(false));
  }, [dispatch]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    dispatch(getBlogs()).finally(() => setRefreshing(false));
  }, [dispatch]);

  useEffect(() => {
    dispatch(getBlogs())
      .then(() => setLoading(false))
      .catch(() => setLoading(false));
  }, [dispatch]);

  const handleCardClick = (item: any) => {
    navigation.navigate('BlogScreen', {blogData: item});
  };

  const renderItem = ({item}: any) => {
    const imageUrl = item?.image_url;
    return (
      <TouchableOpacity
        onPress={() => handleCardClick(item)}
        style={styles.cardContainer}>
        <View style={styles.card}>
          <View style={styles.imageWrapper}>
            <SmartImage
              source={item?.image_url || ''}
              style={styles.image}
              showLoader={true}
              useDataUrl={false}
              onLoad={() => {
                // console.log('Blog image loaded successfully:', item?.title)
              }}
              onError={error =>
                console.error('Blog image failed to load:', item?.title, error)
              }
            />
            <View style={styles.typeRow}>
              <BaseText style={styles.typeBaseText}>
                {item.title || 'Real Estate'}
              </BaseText>
            </View>
            {/* <View style={styles.bookmarkIcon}>
              <Imagepath.BOOKMARK_SVG width={20} height={20} fill={colors.text} />
            </View> */}
          </View>

          <BaseTextBold style={styles.content}>{item?.subtitle}</BaseTextBold>

          <View style={styles.row}>
            <BaseTextBold style={styles.date}>
              {formatDate(item?.createdDate)}
            </BaseTextBold>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('BlogScreen', {blogData: item})
              }>
              <BaseTextBold style={styles.readMore}>Read more</BaseTextBold>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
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

  const renderEmptyComponent = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Imagepath.EmptyBlog />
        <BaseTextBold style={styles.emptyText}>No Blogs Available</BaseTextBold>
        <BaseText>We couldn't find any blog posts at the moment.</BaseText>
      </View>
    );
  };

  return (
    <View style={{flex: 1, backgroundColor: colors.background}}>
      <BackButton onPress={() => navigation.goBack()} />

      {loading ? (
        renderShimmer()
      ) : (
        <FlatList
          data={blogs?.blogs}
          keyExtractor={(item, index) => index.toString()}
          ListHeaderComponent={
            <BaseTextBold style={styles.heading}>
              Recommended Blogs
            </BaseTextBold>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={renderItem}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.container}
        />
      )}
    </View>
  );
};

export default BlogList;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      paddingBottom: 40,
      backgroundColor: colors.Light_Grey,
    },
    heading: {
      fontSize: RFValue(18),
      marginBottom: 10,
      marginTop: 60,
      marginLeft: '2%',
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    cardContainer: {
      marginBottom: 20,
    },
    card: {
      backgroundColor: 'transparent',
      borderRadius: 16,
      padding: 12,
      // shadowColor: GlobalStyles.colors.ShadowColor,
      // shadowOffset: { width: 0, height: 2 },
      // shadowOpacity: 0.08,
      // shadowRadius: 6,
      // elevation: 2,
      // borderWidth: 1,
      // borderColor: colors.grey,
    },
    imageWrapper: {
      position: 'relative',
      width: '100%',
      aspectRatio: 1.6,
      marginBottom: 12,
    },
    image: {
      width: '100%',
      height: '100%',
      borderRadius: 12,
      resizeMode: 'cover',
      backgroundColor: colors.grey,
    },
    typeRow: {
      position: 'absolute',
      top: 15,
      left: 10,
    },
    typeBaseText: {
      fontSize: RFValue(11),
      fontWeight: '600',
      color: GlobalStyles.colors.White,
      backgroundColor: '#00000066',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    bookmarkIcon: {
      position: 'absolute',
      top: 20,
      right: 10,
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      fontSize: RFValue(15),
      textAlign: 'left',
      marginBottom: 8,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
      lineHeight: 20,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    date: {
      fontSize: RFValue(11),
      color: colors.text3,
      fontWeight: '400',
      fontFamily: Platform.OS === 'ios' ? 'SF Pro' : 'sans-serif',
      marginTop: '3%',
    },
    readMore: {
      fontSize: RFValue(13),
      color: colors.Sky_Blue,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    shimmerWrapper: {
      padding: 16,
      paddingTop: 60,
    },
    shimmer: {
      marginBottom: 20,
      height: 220,
      borderRadius: 12,
      width: '100%',
    },
    emptyContainer: {
      marginTop: 80,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: RFValue(16),
      marginVertical: 12,
    },
  });
