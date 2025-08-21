import React, { useContext, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import { useAppDispatch, useAppSelector } from '../SplashScreen';
import { updateHandover } from '../../redux/Slices/authSlice/thunk';
import { useNavigation, useRoute } from '@react-navigation/native';
// Types
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../../navigation/type';
import CustomLoader from '../../components/Common/CustomLoader';
import { ThemeContext } from '../../theme/ThemeProvider';

interface ChecklistResponse {
  [key: string]: {
    action?: string;
    remarks?: string;
  };
}

interface HandoverChecklistProps {
  navigation?: NativeStackNavigationProp<RootStackParamList>;
}

const HandoverChecklist = ({ navigation: navProp }: HandoverChecklistProps) => {
  const navigation = navProp || useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'HandoverChecklist'>>();
  const dispatch = useAppDispatch();
  const { userInfo } = useAppSelector((state) => state.user);
  const updateLoading = useAppSelector((state) => state.user.updateHandoverLoading);
  const updateError = useAppSelector((state) => state.user.updateHandoverError);
  const updateSuccess = useAppSelector((state) => state.user.updateHandoverSuccess);

  // console.log('HandoverChecklist route.params',route.params);
  // Get handover_id and actions_data from route.params
  const handover_id = (route.params as any)?.handover_id || '';
  const actionsData = (route.params as any)?.actionsData || [];
  const action_name = (route.params as any)?.action_name || '';
  const status = (route.params as any)?.status || '';
  const userEmail = (userInfo as any)?.customerData?.matchedUser?.Email ;

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const [responses, setResponses] = useState<ChecklistResponse>(() => {
    if (status === 'Completed') {
      const filled: ChecklistResponse = {};
      actionsData.forEach((item: any) => {
        filled[item.line_item_id] = {
          action: item.action,
          remarks: item.remarks,
        };
      });
      return filled;
    }
    return {};
  });

  const handleResponse = (id: string, key: 'action' | 'remarks', value: string) => {
    setResponses((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [key]: value,
      },
    }));
  };

  const handleSubmit = () => {
    // Build line_items array from responses and actionsData
    const line_items = actionsData.map((item: any) => ({
      line_item_id: item.line_item_id,
      action: responses[item.line_item_id]?.action || '',
      remarks: responses[item.line_item_id]?.remarks || '',
    }));
    // console.log('handover_id', handover_id);
    console.log('line_items', line_items);
    dispatch(updateHandover({ userEmail, handover_id, line_items }))
      .unwrap()
      .then(() => {
        Alert.alert(
          'Success',
          'Handover checklist updated successfully!',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('HandoverList'),
            },
          ],
          { cancelable: false }
        );
      })
      .catch((error) => {
        let message = 'Something went wrong.';
        if (typeof error === 'string') message = error;
        else if (error?.message) message = error.message;
        Alert.alert('Error', message);
      });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <View style={styles.container}>
        <CustomLoader visible={updateLoading || false} />
        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {action_name ? (
            <BaseTextBold style={styles.pageTitle}>{action_name}</BaseTextBold>
          ) : null}
          {actionsData.map((item: any) => {
            const response = responses[item.line_item_id] || {};
            return (
              <View key={item.line_item_id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconWrapper}>
                    <Imagepath.HANDOVER_HOME_SVG />
                  </View>
                  <View>
                    <BaseTextBold style={styles.cardTitle}>{item.action_title}</BaseTextBold>
                    <BaseText style={styles.cardSubtitle}>{item.action_subtitle}</BaseText>
                  </View>
                </View>

                <BaseText style={styles.label}>Action</BaseText>
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      response.action === 'Yes' && styles.selectedButton,
                      status === 'Completed' && { opacity: 0.5 },
                    ]}
                    onPress={() => status !== 'Completed' && handleResponse(item.line_item_id, 'action', 'Yes')}
                    disabled={status === 'Completed'}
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
                      status === 'Completed' && { opacity: 0.5 },
                    ]}
                    onPress={() => status !== 'Completed' && handleResponse(item.line_item_id, 'action', 'No')}
                    disabled={status === 'Completed'}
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
                  onChangeText={(text) => handleResponse(item.line_item_id, 'remarks', text)}
                  multiline
                  editable={status !== 'Completed'}
                />
              </View>
            );
          })}

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit}
            style={styles.submitButton}
            disabled={updateLoading || status === 'Completed'}
          >
            <BaseTextBold style={styles.submitBaseText}>{updateLoading ? 'Submitting...' : 'Submit'}</BaseTextBold>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

export default HandoverChecklist;

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    marginBottom: 8,
  },
  pageTitle: {
    fontSize: RFValue(18),
    paddingHorizontal: 16,
    marginTop: 60,
    marginBottom: 20,
    color:colors.text1
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 60, 
  },
  card: {
    backgroundColor: colors.bgcard,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: GlobalStyles.colors.Black,
    borderColor:colors.BorderColor,
    borderWidth:1,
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
    fontSize: RFValue(13),
    color:colors.text1
  },
  cardSubtitle: {
    fontSize: RFValue(11),
    color:colors.text2
  },
  label: {
    fontSize: RFValue(12),
    marginTop: 8,
    marginBottom: 6,
    color:colors.text1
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
    backgroundColor: colors.Sky_Blue,
    borderColor: colors.Sky_Blue,
  },
  buttonBaseText: {
    color: colors.text1,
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
    backgroundColor: colors.bgcard,
    color:colors.text1
  },
  submitButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: 100,
    paddingVertical: 8,
    borderRadius: 50,
    alignSelf: 'center',
    marginTop: 90,
    bottom:-30
  },
  submitBaseText: {
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    fontSize: RFValue(14),
    fontWeight: '600',
  },
});
