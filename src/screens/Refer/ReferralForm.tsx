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
  Modal,
  FlatList,
  Text,
  Pressable,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import BackButton from '../../ReusableComponents/BackButton';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../SplashScreen';
import { createReferralLead } from '../../redux/Slices/authSlice/thunk';

const ReferralForm = () => {
  const [property, setProperty] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const dispatch = useAppDispatch();
  const loading = useSelector((state: any) => state.user.loading);
  const referralLead = useSelector((state: any) => state.user.referralLead);
  const userInfo = useSelector((state: any) => state.user.userInfo);
  const referralsData = useSelector((state: any) => state.user.referrals);
  const projectNames: string[] = referralsData?.project_names || [];

  const handleSubmit = () => {
    if (!property || !name || !phone || !company) return;
    const userEmail = userInfo?.customerData?.matchedUser?.Email;
    if (!userEmail) return;
    dispatch(createReferralLead({
      propertyName: property,
      LeadName: name,
      phone,
      userEmail,
      company,
    })).unwrap().then(() => {
      setIsModalVisible(true);
      setProperty('');
      setName('');
      setPhone('');
      setCompany('');
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1 }}>
        <BackButton onPress={() => navigation.goBack()} />

        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 120 }}>
          <BaseTextBold style={styles.title}>Refer & Earn</BaseTextBold>

          {/* Property Dropdown */}
          <BaseText style={styles.label}>Property Name</BaseText>
          <TouchableOpacity style={styles.dropdown} onPress={() => setDropdownVisible(true)}>
            <BaseText style={styles.dropdownBaseText}>{property || 'Select'}</BaseText>
            <Icon name="chevron-down-outline" size={18} color="#666" />
          </TouchableOpacity>
          <Modal
            visible={dropdownVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setDropdownVisible(false)}
          >
            <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.2)' }} onPress={() => setDropdownVisible(false)}>
              <View style={{
                backgroundColor: '#fff',
                margin: 40,
                borderRadius: 10,
                padding: 10,
                maxHeight: 350,
                alignSelf: 'center',
                width: '80%',
                justifyContent: 'center',
              }}>
                <FlatList
                  data={projectNames}
                  keyExtractor={(item, idx) => item + idx}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: '#eee' }}
                      onPress={() => {
                        setProperty(item);
                        setDropdownVisible(false);
                      }}
                    >
                      <Text style={{ fontSize: 16, color: '#222' }}>{item}</Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </Pressable>
          </Modal>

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

          {/* Company */}
          <BaseText style={styles.label}>Company</BaseText>
          <TextInput
            style={styles.input}
            placeholder="Enter company name"
            value={company}
            onChangeText={setCompany}
            placeholderTextColor="#aaa"
          />
        </ScrollView>

        {/* Fixed Submit Button */}
        <View style={styles.fixedBottom}>
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={loading}
          >
            <BaseTextBold style={styles.submitBaseText}>{loading ? 'Submitting...' : 'Submit Referral'}</BaseTextBold>
          </TouchableOpacity>
        </View>

        {/* Glassmorphism Modal */}
        <GlassmorphismEffect
          showModal={isModalVisible && !!referralLead}
          modalHandler={() => setIsModalVisible(false)}
          onPressBackDrop={() => setIsModalVisible(false)}
        >
          <FastImage
            source={Imagepath.THUMB_GIF}
            style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
          />
          <BaseTextBold style={styles.modalTitle}>Referral Sent</BaseTextBold>
          <BaseText style={styles.modalBaseText}>
            {referralLead?.message || 'Congratulations! Your referral has been successfully submitted. We appreciate your support in recommending Ramky Estates to others.'}
            {referralLead?.leadId ? `\nLead ID: ${referralLead.leadId}` : ''}
          </BaseText>
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setIsModalVisible(false)}
          >
            <BaseTextBold style={styles.modalButtonBaseText}>Continue</BaseTextBold>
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
    marginVertical: 10,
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
    fontSize: 15,
  },
});
