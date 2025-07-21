import React, {useEffect, useState} from 'react';
import {View, StyleSheet, TouchableOpacity, FlatList} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useDispatch, useSelector} from 'react-redux';
import {RootStackParamList} from '../../navigation/type';
import {getInvoices} from '../../redux/Slices/authSlice/thunk';
import {AppDispatch, AppState} from '../../redux/store';
import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import InvoiceBlue from '../../assets/SVGImages/invoice_blue.svg';
import InvoicePurple from '../../assets/SVGImages/invoice_purple.svg';
import {RFValue} from 'react-native-responsive-fontsize';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';

const InvoiceList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const currentUser = useSelector((state: AppState) => state.user?.userInfo);
  const {invoices} = useSelector((state: AppState) => state.user);
  const dispatch = useDispatch<AppDispatch>();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = {
      userEmail: currentUser?.customerData?.matchedUser?.Email,
    };
    dispatch(getInvoices(params))
      .then(() => {
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching invoices:', error);
        setLoading(false);
      });
  }, [dispatch, currentUser]);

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
    return (
      <View style={styles.emptyContainer}>
        <Imagepath.BOOKING_EMPTY_SCREEN />
        <BaseTextBold style={styles.emptyText}>No Invoices Yet</BaseTextBold>
      </View>
    );
  };

  const renderInvoiceItem = ({item, index}: any) => {
    const IconComponent = index % 2 === 0 ? InvoiceBlue : InvoicePurple;

    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.BaseTextContainer}>
            <BaseTextBold style={styles.projectName}>
              {item.project_name}
            </BaseTextBold>
            <BaseText style={styles.invoiceStatus}>
              {item.overdue_count} Overdue, {item.unpaid_count} Unpaid
            </BaseText>

            <TouchableOpacity
              style={styles.detailsRow}
              onPress={() =>
                navigation.navigate('InvoiceDetailsScreen', {
                  item: item,
                })
              }>
              <BaseTextBold style={styles.viewDetails}>
                View details
              </BaseTextBold>
              <Imagepath.RIGHT_ARROW_CIRCLE_SVG />
            </TouchableOpacity>
          </View>

          <IconComponent width={82} height={82} style={styles.svgIcon} />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.heading}>Invoices</BaseTextBold>

      {loading ? (
        renderShimmer()
      ) : invoices?.invoices?.length === 0 ? (
        renderEmptyComponent()
      ) : (
        <FlatList
          data={invoices?.invoices || []}
          renderItem={renderInvoiceItem}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default InvoiceList;

const styles = StyleSheet.create({
  container: {
    backgroundColor: GlobalStyles.colors.Light_Grey,
    flex: 1,
  },
  heading: {
    fontSize: RFValue(22),
    marginTop: '20%',
    fontWeight: '700',
    color: '#000',
    marginLeft: '5%',
  },
  scrollContent: {
    paddingBottom: '5%',
    marginTop: '5%',
    marginHorizontal: '5%',
  },
  card: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    position: 'relative',
  },
  BaseTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  projectName: {
    fontSize: RFValue(15),
    color: '#000',
    fontWeight: '700',
  },
  invoiceStatus: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    marginVertical: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  viewDetails: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: '600',
    marginRight: 4,
  },
  svgIcon: {
    position: 'absolute',
    right: 5,
    bottom: 5,
  },
});
