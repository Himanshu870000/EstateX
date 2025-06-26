import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';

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
        <Text style={styles.pageTitle}>Type A</Text>
        {checklistItems.map((item) => {
          const response = responses[item.id] || {};
          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.iconWrapper}>
                  <Imagepath.HANDOVER_HOME_SVG />
                </View>
                <View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                </View>
              </View>

              <Text style={styles.label}>Action</Text>
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    response.action === 'Yes' && styles.selectedButton,
                  ]}
                  onPress={() => handleResponse(item.id, 'action', 'Yes')}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      response.action === 'Yes' && styles.selectedText,
                    ]}
                  >
                    Yes
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    response.action === 'No' && styles.selectedButton,
                  ]}
                  onPress={() => handleResponse(item.id, 'action', 'No')}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      response.action === 'No' && styles.selectedText,
                    ]}
                  >
                    No
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Remarks</Text>
              <TextInput
                placeholder="Enter remarks"
                style={styles.input}
                value={response.remarks || ''}
                onChangeText={(text) => handleResponse(item.id, 'remarks', text)}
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
          <Text style={styles.submitText}>Submit</Text>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    paddingHorizontal: 16,
    marginTop: 60,
    marginBottom: 20,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 60, 
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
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
    backgroundColor: '#003F8F',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#888',
  },
  label: {
    fontSize: 14,
    marginTop: 8,
    marginBottom: 6,
    color: '#222',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectedButton: {
    backgroundColor: '#003F8F',
    borderColor: '#003F8F',
  },
  buttonText: {
    color: '#000',
  },
  selectedText: {
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#BDBDBD',
    borderRadius: 8,
    minHeight: 60,
    padding: 10,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
  },
  submitButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: 130,
    paddingVertical: 15,
    borderRadius: 50,
    alignSelf: 'center',
    marginTop: 90,
    bottom:-30
  },
  submitText: {
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
});
