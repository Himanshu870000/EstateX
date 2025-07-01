import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BackButton from '../../ReusableComponents/BackButton';
import Imagepath from '../../Utils/imagepath';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

const referrals = [
  {
    id: '1',
    name: 'Mohan Kumar',
    property: 'Ramky One North',
    email: 'mohankuamr@gmail.com',
    phone: '9876543210',
    status: 'Booked',
  },
  {
    id: '2',
    name: 'Kavita P',
    property: 'Ramky One North',
    email: 'kavitaP@gmail.com',
    phone: '9862016382',
    status: 'Not booked',
  },
];

const ReferralList = () => {
const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.container}>
      <BackButton onPress={()=>navigation.goBack()}/>
      <Text style={styles.heading}>Refer & Earn</Text>

      <TouchableOpacity style={styles.dropdown}>
        <Icon name="chevron-down" size={18} color="#000" />
        <Text style={styles.dropdownText}>This month</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {referrals.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.avatarCircle}>
                <Imagepath.PERSON_SVG />
              </View>
              <View style={styles.details}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.property}>Property Name: {item.property}</Text>
              </View>
            </View>

            <Text style={styles.info}>Email ID: <Text style={styles.infoValue}>{item.email}</Text></Text>
            <Text style={styles.info}>Phone Number: <Text style={styles.infoValue}>{item.phone}</Text></Text>

            <View
              style={[
                styles.statusTag,
                item.status === 'Booked' ? styles.booked : styles.notBooked,
              ]}
            >
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.referButton} onPress={() => navigation.navigate('ReferralForm')}>
        <Text style={styles.referButtonText}>Refer now</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ReferralList;

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    padding: 16,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
    marginBottom: 30,
    marginTop:60
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dropdownText: {
    fontSize: 14,
    color: '#222',
    right:200
  },
  scrollContent: {
    paddingBottom: 120,
  },
  referButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    width: width - 32,
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
  },
  referButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#084B88',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
  },
  property: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  info: {
    fontSize: 13,
    color: '#333',
    marginBottom: 4,
  },
  infoValue: {
    fontWeight: '500',
    color: '#444',
  },
  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  booked: {
    backgroundColor: '#22c55e',
  },
  notBooked: {
    backgroundColor: '#f97316',
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
});
