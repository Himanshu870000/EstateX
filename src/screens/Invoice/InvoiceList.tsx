import React from 'react';
import { View,StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import InvoiceBlue from '../../assets/SVGImages/invoice_blue.svg';
import InvoicePurple from '../../assets/SVGImages/invoice_purple.svg';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BackButton from '../../ReusableComponents/BackButton';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';

const invoices = [
  {
    id: '1',
    project: 'Ramky One Odyssey',
    overdue: 1,
    unpaid: 2,
    Icon: InvoiceBlue,
  },
  {
    id: '2',
    project: 'Ramky One Karnival',
    overdue: 0,
    unpaid: 6,
    Icon: InvoicePurple,
  },
];

const InvoiceList = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.container}>
          <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.heading}>Invoices</BaseTextBold>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {invoices.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardContent}>
              <View style={styles.BaseTextContainer}>
                <BaseTextBold style={styles.projectName}>{item.project}</BaseTextBold>
                <BaseText style={styles.invoiceStatus}>
                  {item.overdue} Overdue, {item.unpaid} Unpaid
                </BaseText>
                <TouchableOpacity
                  style={styles.detailsRow}
                  onPress={() => navigation.navigate('InvoiceDetailsScreen')}
                >
                  <BaseTextBold style={styles.viewDetails}>View details</BaseTextBold>
                  <Imagepath.RIGHT_ARROW_CIRCLE_SVG />
                </TouchableOpacity>
              </View>
            </View>
            <item.Icon width={82} height={82} style={styles.svgIcon} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    flex: 1,
  },
  heading: {
    fontSize: 20,
    marginBottom: 30,
    lineHeight: 28,
    marginVertical: 20,
    marginTop:90
  },
  scrollContent: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor:GlobalStyles.colors.White,
    borderRadius: 12,
    padding: 20,
    height: 121,
    marginBottom: 30,
    
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  BaseTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  projectName: {
    fontSize: 16,
  },
  invoiceStatus: {
    fontSize: 14,
    color: GlobalStyles.colors.Dark_Grey,
    marginVertical: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewDetails: {
    fontSize: 14,
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: '600',
    marginRight: 4,
  },
  svgIcon: {
    alignSelf: 'flex-end',
    position: 'absolute',
    bottom: 0,
    right: 5,
  },
});

export default InvoiceList;
