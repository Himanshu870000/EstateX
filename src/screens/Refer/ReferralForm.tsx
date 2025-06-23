import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import SvgImage from '../../assets/SVGImages/refermail.svg'; // use your actual SVG


const ReferralForm = () => {
  const [property, setProperty] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const navigation = useNavigation();
  const [isModalVisible, setIsModalVisible] = useState(false);


  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Icon name="chevron-back" size={22} color="#000" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Refer & Earn</Text>

      {/* Property Dropdown */}
      <Text style={styles.label}>Property Name</Text>
      <TouchableOpacity style={styles.dropdown}>
        <Text style={styles.dropdownText}>{property || 'Select'}</Text>
        <Icon name="chevron-down-outline" size={18} color="#666" />
      </TouchableOpacity>

      {/* Full Name */}
      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter full name"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#aaa"
      />

      {/* Phone Number */}
      <Text style={styles.label}>Phone Number</Text>
      <View style={styles.phoneInputContainer}>
        <Image
          source={{
            uri: 'https://flagcdn.com/w40/in.png',
          }}
          style={styles.flag}
        />
        <Text style={styles.countryCode}>91</Text>
        <Icon name="chevron-down-outline" size={14} color="#555" style={{ marginRight: 6 }} />
        <TextInput
          style={styles.phoneInput}
          placeholder="Enter 10 Digit Number"
          keyboardType="number-pad"
          value={phone}
          onChangeText={setPhone}
          maxLength={10}
          placeholderTextColor="#aaa"
        />
      </View>

      {/* Submit Button */}
      <TouchableOpacity style={styles.submitBtn} onPress={() => setIsModalVisible(true)}>
        <Text style={styles.submitText}>Submit Referral</Text>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <SvgImage width={50} height={50} style={styles.modalIcon} />
            <Text style={styles.modalTitle}>Referral Sent</Text>
            <Text style={styles.modalText}>
              Congratulations! Your referral has been successfully submitted. We appreciate your support in recommending Ramky Estates to others.
            </Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setIsModalVisible(false)}>
              <Text style={styles.modalButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
};

export default ReferralForm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f7f7f7',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backText: {
    fontSize: 15,
    marginLeft: 6,
    color: '#000',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginVertical: 10,
    color: '#000',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
    marginTop: 16,
    marginBottom: 6,
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    fontSize: 14,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#000',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
  },
  flag: {
    width: 24,
    height: 16,
    resizeMode: 'contain',
    marginRight: 6,
  },
  countryCode: {
    fontSize: 14,
    color: '#000',
    marginRight: 4,
  },
  phoneInput: {
    flex: 1,
    fontSize: 14,
    color: '#000',
    paddingVertical: 12,
  },
  submitBtn: {
    backgroundColor: '#084B88',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 40,
  },
  submitText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: '#f2f2f2',
    borderRadius: 16,
    padding: 24,
    width: '80%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#aaa',
  },
  modalIcon: {
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#000',
  },
  modalText: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#084B88',
  },
  modalButtonText: {
    color: '#084B88',
    fontWeight: '600',
    fontSize: 15,
  },

});
