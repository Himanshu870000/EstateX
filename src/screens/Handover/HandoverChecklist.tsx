import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const checklistItems = [
  { id: 1, title: 'Dinning & Kitchen', subtitle: 'Flooring' },
  { id: 2, title: 'Living Room', subtitle: 'Flooring' },
  { id: 3, title: 'Guest Bed Room', subtitle: 'Flooring' },
  { id: 4, title: 'Master Bedroom', subtitle: 'Flooring' },
  { id: 5, title: 'Lounge Area', subtitle: 'Flooring' },
];

const HandoverChecklist = ({ navigation }) => {
  const [responses, setResponses] = useState({});

  const handleResponse = (id, key, value) => {
    setResponses((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [key]: value,
      },
    }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <BaseTextBold style={styles.pageTitle}>Type A</BaseTextBold>
        {checklistItems.map((item) => {
          const response = responses[item.id] || {};
          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.iconWrapper}>
                  <Imagepath.HANDOVER_HOME_SVG />
                </View>
                <View>
                  <BaseTextBold style={styles.cardTitle}>{item.title}</BaseTextBold>
                  <BaseText style={styles.cardSubtitle}>{item.subtitle}</BaseText>
                </View>
              </View>

              <BaseText style={styles.label}>Action</BaseText>
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    response.action === 'Yes' && styles.selectedButton,
                  ]}
                  onPress={() => handleResponse(item.id, 'action', 'Yes')}
                >
                  <BaseText
                    style={[
                      styles.buttonBaseText,
                      response.action === 'Yes' && styles.selectedBaseText,
                    ]}
                  >
                    Yes
                  </BaseText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    response.action === 'No' && styles.selectedButton,
                  ]}
                  onPress={() => handleResponse(item.id, 'action', 'No')}
                >
                  <BaseText
                    style={[
                      styles.buttonBaseText,
                      response.action === 'No' && styles.selectedBaseText,
                    ]}
                  >
                    No
                  </BaseText>
                </TouchableOpacity>
              </View>

              <BaseText style={styles.label}>Remarks</BaseText>
              <TextInput
                style={styles.input}
                value={response.remarks || ''}
                onChangeText={(Text) => handleResponse(item.id, 'remarks', BaseText)}
                multiline
              />
            </View>
          );
        })}

        {/* Submit Button */}
        <TouchableOpacity
          onPress={() => navigation.navigate('HandoverList')}
          style={styles.submitButton}
        >
          <BaseTextBold style={styles.submitBaseText}>Submit</BaseTextBold>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default HandoverChecklist;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  header: {
    marginBottom: 8,
  },
  pageTitle: {
    fontSize: RFValue(20),
    paddingHorizontal: 16,
    marginTop: 60,
    marginBottom: 20,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 60, 
  },
  card: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTitle: {
    fontSize: RFValue(15),
  },
  cardSubtitle: {
    fontSize: RFValue(13),
    color: GlobalStyles.colors.Dark_Grey,
  },
  label: {
    fontSize: RFValue(14),
    marginTop: 8,
    marginBottom: 6,
    color: GlobalStyles.colors.Dark_Grey,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Grey,
    borderRadius: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectedButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    borderColor: GlobalStyles.colors.Dark_Blue,
  },
  buttonBaseText: {
    color: GlobalStyles.colors.Black,
  },
  selectedBaseText: {
    color: GlobalStyles.colors.White,
  },
  input: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Neutral_Grey,
    borderRadius: 8,
    minHeight: 60,
    padding: 10,
    textAlignVertical: 'top',
    backgroundColor: GlobalStyles.colors.White,
  },
  submitButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: 160,
    paddingVertical: 8,
    borderRadius: 50,
    alignSelf: 'center',
    marginTop: 90,
    bottom:-30
  },
  submitBaseText: {
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    fontSize: RFValue(16),
    fontWeight: '600',
  },
});
