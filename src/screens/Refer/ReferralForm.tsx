import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import BackButton from '../../ReusableComponents/BackButton';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';

const ReferralForm = () => {
  const [property, setProperty] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isModalVisible, setIsModalVisible] = useState(false);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1 }}>
        <BackButton onPress={() => navigation.goBack()} />

        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 120 }}>
          <BaseText style={styles.title}>Refer & Earn</BaseText>

          {/* Property Dropdown */}
          <BaseText style={styles.label}>Property Name</BaseText>
          <TouchableOpacity style={styles.dropdown}>
            <BaseText style={styles.dropdownBaseText}>{property || 'Select'}</BaseText>
            <Icon name="chevron-down-outline" size={18} color="#666" />
          </TouchableOpacity>

          {/* Full Name */}
          <BaseText style={styles.label}>Full Name</BaseText>
          <TextInput
            style={styles.input}
            placeholder="Enter full name"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#aaa"
          />

          {/* Phone Number */}
          <BaseText style={styles.label}>Phone Number</BaseText>
          <View style={styles.phoneInputContainer}>
            <Image
              source={{ uri: 'https://flagcdn.com/w40/in.png' }}
              style={styles.flag}
            />
            <BaseText style={styles.countryCode}>91</BaseText>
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
        </ScrollView>

        {/* Fixed Submit Button */}
        <View style={styles.fixedBottom}>
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={() => setIsModalVisible(true)}
          >
            <BaseText style={styles.submitBaseText}>Submit Referral</BaseText>
          </TouchableOpacity>
        </View>

        {/* Glassmorphism Modal */}
        <GlassmorphismEffect
          showModal={isModalVisible}
          modalHandler={() => setIsModalVisible(false)}
          onPressBackDrop={() => setIsModalVisible(false)}
        >
            <FastImage
          source={Imagepath.THUMB_GIF}
          style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
        />
          <BaseText style={styles.modalTitle}>Referral Sent</BaseText>
          <BaseText style={styles.modalBaseText}>
            Congratulations! Your referral has been successfully submitted. We appreciate your support in recommending Ramky Estates to others.
          </BaseText>
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setIsModalVisible(false)}
          >
            <BaseText style={styles.modalButtonBaseText}>Continue</BaseText>
          </TouchableOpacity>
        </GlassmorphismEffect>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ReferralForm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f7f7f7',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginVertical: 10,
    color: '#000',
    marginTop: 60,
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
  dropdownBaseText: {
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
  submitBaseText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  fixedBottom: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  modalIcon: {
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#fff',
  },
  modalBaseText: {
    fontSize: 14,
    color: '#eee',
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
  modalButtonBaseText: {
    color: '#084B88',
    fontWeight: '600',
    fontSize: 15,
  },
});
