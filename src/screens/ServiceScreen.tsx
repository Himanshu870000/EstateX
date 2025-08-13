import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Card from '../ReusableComponents/Card';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import BackButton from '../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import {useDispatch, useSelector} from 'react-redux';
import {AppDispatch} from '../redux/store';
import {getServices} from '../redux/Slices/authSlice/thunk';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {RFValue} from 'react-native-responsive-fontsize';
import EmptyList from '../ReusableComponents/EmptyList';
import { ThemeContext } from '../theme/ThemeProvider';

const ServiceScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const dispatch = useDispatch<AppDispatch>();
  const {services} = useSelector((state: any) => state.user);
  const [loading, setLoading] = useState(true);
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  useEffect(() => {
    dispatch(getServices())
      .then(() => setLoading(false))
      .catch(() => setLoading(false));
  }, [dispatch]);

  console.log('services--->', services);

  const renderShimmer = () => (
    <View style={styles.shimmerWrapper}>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={styles.shimmer}
          shimmerColors={[GlobalStyles.colors.ShimmerColor,
             GlobalStyles.colors.Half_White, 
             GlobalStyles.colors.ShimmerColor]}
        />
      ))}
    </View>
  );

  const renderEmptyComponent = () => {
    if (loading) return null;
    return (
      <EmptyList
          title="No Services Available"
          description="There are no services listed here yet. Check back soon or explore other sections."
          SvgIcon={Imagepath.Services}
        />
      // <View style={styles.emptyContainer}>
      //   <Imagepath.Services />
      //   <BaseTextBold style={styles.emptyText}>
      //     No Services Available
      //   </BaseTextBold>
      //   <BaseText>We couldn't find any services at the moment.</BaseText>
      // </View>
    );
  };

  const renderItem = ({item}: any) => {
    return (
      <Card style={styles.card}>
        {/* Icon and Title Row */}
        <View style={styles.iconTitleRow}>
          <Imagepath.SERVICE_SVG width={30} height={30} />
          <BaseTextBold style={styles.title}>{item.service_title}</BaseTextBold>
        </View>

        {item.service_item && (
          <BaseTextBold style={styles.subtitle}>
            {item.service_item}
          </BaseTextBold>
        )}
        {item.address && (
          <BaseText style={styles.address}>{item.address}</BaseText>
        )}
        <BaseText style={styles.phone}>{item.phone}</BaseText>
      </Card>
    );
  };

  return (
    <View style={{flex: 1}}>
      <BackButton onPress={() => navigation.goBack()} />

      <FlatList
        data={services?.services}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        ListEmptyComponent={loading ? renderShimmer : renderEmptyComponent}
        ListHeaderComponent={
          <BaseTextBold style={styles.header}>Services</BaseTextBold>
        }
        contentContainerStyle={styles.container}
      />
    </View>
  );
};

export default ServiceScreen;

const style = (colors: any) => StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.Light_Grey,
    flexGrow: 1,
  },
  header: {
    fontSize: RFValue(18),
    marginBottom: 30,
    marginTop: 60,
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  card: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: colors.bgcard,
    borderRadius: 12,
    elevation: 3,
    borderWidth:1,
    borderColor:colors.BorderColor
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: RFValue(14),
    marginLeft: 8,
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  subtitle: {
    fontSize: RFValue(10),
    fontWeight: '600',
    marginBottom: 4,
    marginTop: 5,
    color:colors.text1
  },
  address: {
    fontSize: RFValue(10),
    marginBottom: 4,
    color:colors.text1
  },
  phone: {
    fontSize: RFValue(10),
    fontWeight: '500',
    marginTop: 4,
    color:colors.text1
  },
  shimmerWrapper: {
    paddingHorizontal: 16,
  },
  shimmer: {
    marginHorizontal: 20,
    marginBottom: 16,
    height: 200,
    borderRadius: 8,
    width: '90%',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: RFValue(14),
    marginTop: 12,
    marginBottom: 6,
  },
});
