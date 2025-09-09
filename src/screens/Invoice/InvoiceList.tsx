import React, { useContext, useEffect,useCallback, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  RefreshControl,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';

import { RootStackParamList } from '../../navigation/type';
import { getInvoices } from '../../redux/Slices/authSlice/thunk';
import { AppDispatch, RootState } from '../../redux/store';

import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';

import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';

import InvoiceBlue from '../../assets/SVGImages/invoice_blue.svg';
import InvoicePurple from '../../assets/SVGImages/invoice_purple.svg';
import { RFValue } from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import EmptyList from '../../ReusableComponents/EmptyList';
import CustomLoader from '../../components/Common/CustomLoader';
import { ThemeContext } from '../../theme/ThemeProvider';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';

const InvoiceList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const currentUser = useSelector((state: RootState) => state.user?.userInfo);
  const { invoices, loading } = useSelector((state: RootState) => state.user);
  const [refreshing, setRefreshing] = useState(false);


  const dispatch = useDispatch<AppDispatch>();
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  console.log(loading);
  console.log('📋 InvoiceList - Current invoices data:', invoices);
  console.log('📋 InvoiceList - Invoices array:', invoices?.invoices);
  console.log('📋 InvoiceList - Current user:', currentUser?.customerData?.matchedUser?.Email);

    useFocusEffect(
      React.useCallback(() => {
        if (currentUser?.customerData?.matchedUser?.Email) {
          const params = {
            userEmail: currentUser.customerData.matchedUser.Email,
          };
          console.log('📋 InvoiceList - Fetching invoices with params:', params);
          dispatch(getInvoices(params));
        } else {
          console.log('⚠️ InvoiceList - No user email available yet');
        }
      }, [dispatch, currentUser])
    );
    const fetchInvoices = useCallback(() => {
      if (currentUser?.customerData?.matchedUser?.Email) {
        const params = {
          userEmail: currentUser.customerData.matchedUser.Email,
        };
        console.log('📋 InvoiceList - Fetching invoices with params:', params);
        dispatch(getInvoices(params));
      } else {
        console.log('⚠️ InvoiceList - No user email available for fetchInvoices');
      }
    }, [dispatch, currentUser]);
    
    // Add useEffect to handle initial data fetch when user becomes available
    useEffect(() => {
      if (currentUser?.customerData?.matchedUser?.Email && !invoices?.invoices && !loading) {
        console.log('📋 InvoiceList - Initial fetch triggered by user data availability');
        fetchInvoices();
      }
    }, [currentUser, invoices?.invoices, loading, fetchInvoices]);
    
    const onRefresh = useCallback(() => {
      setRefreshing(true);
      if (currentUser?.customerData?.matchedUser?.Email) {
        fetchInvoices();
      } else {
        console.log('⚠️ InvoiceList - No user email available for refresh');
      }
      setTimeout(() => {
        setRefreshing(false);
      }, 1000); // small delay for smoother UI
    }, [fetchInvoices, currentUser]);


  const renderInvoiceItem = ({ item, index }: any) => {
    const IconComponent = index % 2 === 0 ? InvoiceBlue : InvoicePurple;

    // Calculate counts from the invoices array
    const invoices = item.details?.invoices || [];
    const unpaidCount = invoices.filter((inv: any) => 
      inv.status && (inv.status.includes('Unpaid') || inv.status.includes('Partially Paid'))
    ).length;
    const overdueCount = invoices.filter((inv: any) => 
      inv.status && inv.status.includes('Overdue')
    ).length;

    // Check if this item has valid project data
    const hasValidData = item.details?.project_name && 
      item.details?.project_name !== 'N/A' && 
      item.details?.project_name !== '';

    // Check if this item has actual SAP data (not just fallback)
    const hasSapData = invoices.some((inv: any) => 
      inv.title !== 'No SAP data available' && inv.status[0] !== 'Unknown'
    );

    if (loading) {
      return (
        <>
          {[...Array(3)].map((_, i) => (
            <ShimmerPlaceholder
              key={i}
              LinearGradient={LinearGradient}
              style={styles.shimmer}
              shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
            />
          ))}
        </>
      );
    }

    // Show items with valid project data, even if they don't have SAP data yet
    if (!hasValidData) {
      console.log('⚠️ Skipping item without valid project data:', item);
      return null;
    }

    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.BaseTextContainer}>
            <BaseTextBold style={styles.projectName}>
              {item.details?.project_name || 'N/A'}
            </BaseTextBold>
            <BaseText style={styles.invoiceStatus}>
              {hasSapData ? `${overdueCount} Overdue, ${unpaidCount} Unpaid` : 'Loading invoice data...'}
            </BaseText>

            <TouchableOpacity
              style={styles.detailsRow}
              onPress={() =>
                navigation.navigate('InvoiceDetailsScreen', {
                  item: item,
                  selectedFilter: selectedFilter,
                })
              }>
              <BaseTextBold style={styles.viewDetails}>
                View details
              </BaseTextBold>
              {colors.currentTheme=='light' ?
              <Imagepath.RIGHT_ARROW_CIRCLE_SVG  style={{top:6}}/>:
              <Imagepath.RightArrW style={{top:6}}/>}
            </TouchableOpacity>
          </View>

          </View>
          <IconComponent width={82} height={82} style={styles.svgIcon} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.heading}>Invoices</BaseTextBold>

      {loading && !invoices?.invoices ? (
        <View style={styles.scrollContent}>
          {[...Array(3)].map((_, i) => (
            <ShimmerPlaceholder
              key={i}
              LinearGradient={LinearGradient}
              style={styles.shimmer}
              shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
            />
          ))}
        </View>
      ) : (
        <FlatList
          data={invoices?.invoices || []}
          renderItem={renderInvoiceItem}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyList
              title="No Invoices Available"
              description="Your invoices will appear here once you make a booking or a payment is generated."
              SvgIcon={Imagepath.EmptyInvoice}
            />
          }
        />
      )}
    </View>
  );
};

export default InvoiceList;

const style = (colors: any) => StyleSheet.create({
  container: {
    padding: 2,
    backgroundColor:colors.Light_Grey,
    flex: 1,
  },
  heading: {
    fontSize: RFValue(20),
    marginTop: '12%',
    fontWeight: '700',
    color: colors.text1,
    marginLeft: '5%',
  },
  scrollContent: {
    paddingBottom: '5%',
    marginTop: '5%',
    marginHorizontal: '5%',
  },
  card: {
    backgroundColor: colors.bgcard,
    borderWidth:1,
    borderColor:colors.BorderColor,
    borderRadius: 16,
    padding: 18,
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
    paddingBottom: 10,
  },
  BaseTextContainer: {
    flex: 1,
    // paddingRight: 8,
  },
  projectName: {
    fontSize: RFValue(13),
    color: colors.text1,
    fontWeight: '700',
  },
  invoiceStatus: {
    fontSize: RFValue(12),
    color: colors.text3,
    marginVertical: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -10,
  },
  viewDetails: {
    fontSize: RFValue(12),
    color: colors.text5,
    fontWeight: '600',
    marginRight: 4,
    marginTop:10
  },
  svgIcon: {
    position: 'absolute',
    right: 5,
    bottom: 0,
  },
  filterButton: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginHorizontal: 4,
    height: 44,
  },
   shimmer: {
    height: 120,
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
  },
});
