import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import InvoiceBlue from '../../assets/SVGImages/invoice_blue.svg';
import InvoicePurple from '../../assets/SVGImages/invoice_purple.svg';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BackButton from '../../ReusableComponents/BackButton';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';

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
      <Text style={styles.heading}>Invoices</Text>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {invoices.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardContent}>
              <View style={styles.textContainer}>
                <Text style={styles.projectName}>{item.project}</Text>
                <Text style={styles.invoiceStatus}>
                  {item.overdue} Overdue, {item.unpaid} Unpaid
                </Text>
                <TouchableOpacity
                  style={styles.detailsRow}
                  onPress={() => navigation.navigate('InvoiceDetailsScreen')}
                >
                  <Text style={styles.viewDetails}>View details</Text>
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
    backgroundColor: '#F2F2F2',
    flex: 1,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#232323',
    lineHeight: 28,
    marginVertical: 20,
    marginTop:60
  },
  scrollContent: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    height: 121,
    marginBottom: 12,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  invoiceStatus: {
    fontSize: 14,
    color: '#555',
    marginVertical: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop:10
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
