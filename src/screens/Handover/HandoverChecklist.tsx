import React, { useContext, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "react-native-responsive-screen";
import { useAppDispatch, useAppSelector } from '../SplashScreen';
import { getNewHandoverData, submitHandoverData } from '../../redux/Slices/authSlice/thunk';
import { useNavigation, useRoute } from '@react-navigation/native';
// Types
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../../navigation/type';
import CustomLoader from '../../components/Common/CustomLoader';
import { ThemeContext } from '../../theme/ThemeProvider';
import DropDown from '../../ReusableComponents/DropDown';
import SmartImage from '../../components/Common/SmartImage';

interface ChecklistItemResponse {
  [key: string]: {
    action?: 'Completed' | 'Pending' | 'N/A';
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
  const { newHandoverData, newHandoverLoading, newHandoverError, submitHandoverLoading, submitHandoverError, submitHandoverSuccess } = useAppSelector((state) => state.user);

  const userEmail = (userInfo as any)?.customerData?.matchedUser?.Email;
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const [selectedProject, setSelectedProject] = useState<string>('');
  const [responses, setResponses] = useState<ChecklistItemResponse>({});

  // Get project list from dashboard data or use default
  const dashboardProjects = useAppSelector((state: any) => state.user.dashboardData?.projects_data || []);
  const projectList = dashboardProjects.map((project: any) => project.project_name).filter(Boolean);
  
  // Get selectedProject from route params if available (for backward compatibility)
  const routeSelectedProject = (route.params as any)?.selectedProject;

  useEffect(() => {
    // If we have a selectedProject from route params, use it
    if (routeSelectedProject) {
      setSelectedProject(routeSelectedProject);
    } else if (projectList.length > 0) {
      // Otherwise, use the first project from the dashboard
      setSelectedProject(projectList[0]);
    }
  }, [routeSelectedProject, projectList]);

  useEffect(() => {
    if (userEmail && selectedProject) {
      dispatch(getNewHandoverData({ userEmail, selectedProject }));
    }
  }, [userEmail, selectedProject]);

  // Debug: Log image URL when data changes
  useEffect(() => {
    if (newHandoverData?.projectDetails?.image) {
      const originalUrl = newHandoverData.projectDetails.image;
      console.log('Image URL Debug:', {
        original: originalUrl,
        isGoogleDrive: originalUrl.includes('drive.google.com')
      });
    }
  }, [newHandoverData]);

  // Debug: Log checklist items structure
  useEffect(() => {
    if (newHandoverData?.checklistItems) {
      console.log('Checklist Items Debug:', {
        items: newHandoverData.checklistItems,
        count: newHandoverData.checklistItems.length,
        structure: newHandoverData.checklistItems.map(item => ({
          section: item.section,
          location: item.location,
          questionId: item.questionId,
          hasId: !!item.questionId
        }))
      });
    }
  }, [newHandoverData]);

  const handleResponse = (itemKey: string, key: 'action' | 'remarks', value: string) => {
    setResponses((prev) => ({
      ...prev,
      [itemKey]: {
        ...prev[itemKey],
        [key]: value,
      },
    }));
  };

  const handleSubmit = () => {
    // Validate that all items have actions selected
    const checklistItems = newHandoverData?.checklistItems || [];
    const hasAllActions = checklistItems.every((item) => {
      const itemKey = `${item.section}-${item.location}`;
      return responses[itemKey]?.action;
    });

    if (!hasAllActions) {
      Alert.alert('Error', 'Please select an action for all checklist items.');
      return;
    }

    // Build responses array for the new API
    // The API now provides questionId in the response, which should be used as handoverQuestion
    const apiResponses = checklistItems.map((item) => {
      const itemKey = `${item.section}-${item.location}`;
      const response = responses[itemKey];
      
      if (!item.questionId) {
        console.warn(`No questionId found for item: ${itemKey}`);
      }
      
      return {
        handoverQuestion: item.questionId, // Use questionId from API response
        action: response?.action || 'N/A',
        remarks: response?.remarks || '',
      };
    });

    // Validate that we have proper handoverQuestion IDs
    const invalidResponses = apiResponses.filter(response => 
      !response.handoverQuestion || response.handoverQuestion.includes('-')
    );
    
    if (invalidResponses.length > 0) {
      console.error('Invalid handoverQuestion IDs found:', invalidResponses);
      Alert.alert(
        'Error', 
        'Some checklist items are missing proper IDs. Please contact support.',
        [{ text: 'OK' }]
      );
      return;
    }

    const submitPayload = {
      projectName: selectedProject,
      email: userEmail,
      responses: apiResponses,
    };

    console.log('Submitting handover data:', submitPayload);
    console.log('HandoverQuestion IDs being sent:', apiResponses.map(r => r.handoverQuestion));
    
    dispatch(submitHandoverData(submitPayload))
      .unwrap()
      .then((result) => {
        console.log('Submit success:', result);
        
        // Check if the API returned an error status
        if (result.status === 'error') {
          Alert.alert('Error', result.message || 'Failed to submit handover data');
          return;
        }
        
        Alert.alert(
          'Success',
          result.message || 'Handover checklist submitted successfully!',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ],
          { cancelable: false }
        );
      })
      .catch((error) => {
        console.error('Submit error:', error);
        let message = 'Something went wrong.';
        if (typeof error === 'string') message = error;
        else if (error?.message) message = error.message;
        Alert.alert('Error', message);
      });
  };

  const renderActionButton = (itemKey: string, action: 'Completed' | 'Pending' | 'N/A', label: string) => {
    const isSelected = responses[itemKey]?.action === action;
    let buttonStyle = styles.actionButton;
    let textStyle = styles.buttonText;

    switch (action) {
      case 'Completed':
        buttonStyle = isSelected ? styles.completedButton : styles.completedButtonUnselected;
        textStyle = isSelected ? styles.selectedButtonText : styles.completedButtonText;
        break;
      case 'Pending':
        buttonStyle = isSelected ? styles.pendingButton : styles.pendingButtonUnselected;
        textStyle = isSelected ? styles.selectedButtonText : styles.pendingButtonText;
        break;
      case 'N/A':
        buttonStyle = isSelected ? styles.naButton : styles.naButtonUnselected;
        textStyle = isSelected ? styles.selectedButtonText : styles.naButtonText;
        break;
    }

    return (
      <TouchableOpacity
        style={buttonStyle}
        onPress={() => handleResponse(itemKey, 'action', action)}
      >
        <BaseText style={textStyle}>{label}</BaseText>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <View style={styles.container}>
        <CustomLoader visible={newHandoverLoading || false} />
        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
        </View>
        
        <ScrollView contentContainerStyle={styles.content}>
          <BaseTextBold style={styles.pageTitle}>
            Handover (Checklist for Final Handing over)
          </BaseTextBold>

          {/* Property Selection */}
          <View style={styles.propertySelection}>
            <BaseText style={styles.label}>Select Property</BaseText>
            {projectList.length > 0 ? (
              <DropDown
                options={projectList}
                selected={selectedProject || 'Select a property'}
                onSelect={setSelectedProject}
                style={styles.dropdown}
              />
            ) : (
              <View style={styles.noProjectsContainer}>
                <BaseText style={styles.noProjectsText}>
                  No projects available. Please check your dashboard.
                </BaseText>
              </View>
            )}
          </View>

          {/* Project Details Card */}
          {newHandoverData?.projectDetails && (
            <View style={styles.projectCard}>
              {newHandoverData.projectDetails.image ? (
                <SmartImage
                  source={newHandoverData.projectDetails.image}
                  style={styles.projectImage}
                  resizeMode="cover"
                  onLoad={() => console.log('Project image loaded successfully:', newHandoverData.projectDetails.projectName)}
                  onError={(error) => console.error('Project image failed to load:', newHandoverData.projectDetails.projectName, error)}
                  showLoader={true}
                />
              ) : (
                <View style={styles.projectImagePlaceholder}>
                  <Imagepath.HANDOVER_HOME_SVG />
                </View>
              )}
              <View style={styles.projectInfo}>
                <BaseTextBold style={styles.projectName}>
                  {newHandoverData.projectDetails.projectName}
                </BaseTextBold>
                <BaseText style={styles.projectSubtitle}>
                  Project Name: {newHandoverData.projectDetails.projectName}
                </BaseText>
              </View>
            </View>
          )}

          {/* Checklist Items */}
          {newHandoverData?.checklistItems?.map((item, index) => {
            const itemKey = `${item.section}-${item.location}`;
            const response = responses[itemKey] || {};

            return (
              <View key={index} style={styles.checklistCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconWrapper}>
                    <Imagepath.HANDOVER_HOME_SVG />
                  </View>
                  <View style={styles.cardContent}>
                    <BaseTextBold style={styles.cardTitle}>{item.section}</BaseTextBold>
                    <BaseText style={styles.cardSubtitle}>{item.location}</BaseText>
                  </View>
                </View>

                <BaseText style={styles.label}>Action</BaseText>
                <View style={styles.actionRow}>
                  {renderActionButton(itemKey, 'Completed', 'Completed')}
                  {renderActionButton(itemKey, 'Pending', 'Pending')}
                  {renderActionButton(itemKey, 'N/A', 'N/A')}
                </View>

                <BaseText style={styles.label}>Remarks</BaseText>
                <TextInput
                  style={styles.input}
                  value={response.remarks || ''}
                  onChangeText={(text) => handleResponse(itemKey, 'remarks', text)}
                  multiline
                  placeholder="Add your remarks here..."
                  placeholderTextColor={colors.text2}
                />
              </View>
            );
          })}

          {/* Submit Button */}
          {newHandoverData?.checklistItems && newHandoverData.checklistItems.length > 0 && selectedProject && (
            <TouchableOpacity
              onPress={handleSubmit}
              style={styles.submitButton}
              disabled={submitHandoverLoading}
            >
              <BaseTextBold style={styles.submitButtonText}>
                {submitHandoverLoading ? 'Submitting...' : 'Submit'}
              </BaseTextBold>
            </TouchableOpacity>
          )}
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
    color: colors.text1,
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 60,
  },
  propertySelection: {
    marginBottom: 20,
  },
  label: {
    fontSize: RFValue(14),
    marginBottom: 8,
    color: colors.text1,
    fontWeight: '500',
  },
  dropdown: {
    borderWidth: 1,
    borderColor: colors.BorderColor,
    borderRadius: 8,
    backgroundColor: colors.bgcard,
  },
  noProjectsContainer: {
    borderWidth: 1,
    borderColor: colors.BorderColor,
    borderRadius: 8,
    backgroundColor: colors.bgcard,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  noProjectsText: {
    fontSize: RFValue(12),
    color: colors.text2,
    textAlign: 'center',
  },
  projectCard: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  projectImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
  },
  projectImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: RFValue(16),
    color: GlobalStyles.colors.White,
    marginBottom: 4,
  },
  projectSubtitle: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.White,
    opacity: 0.8,
  },
  checklistCard: {
    backgroundColor: colors.bgcard,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: GlobalStyles.colors.Black,
    borderColor: colors.BorderColor,
    borderWidth: 1,
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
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
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: RFValue(14),
    color: colors.text1,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: RFValue(12),
    color: colors.text2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  completedButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: '#4caf50',
    borderColor: '#4caf50',
  },
  completedButtonUnselected: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: '#4caf50',
  },
  pendingButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: '#ff9800',
    borderColor: '#ff9800',
  },
  pendingButtonUnselected: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: '#ff9800',
  },
  naButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: '#f44336',
    borderColor: '#f44336',
  },
  naButtonUnselected: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: '#f44336',
  },
  buttonText: {
    fontSize: RFValue(12),
    fontWeight: '500',
  },
  completedButtonText: {
    fontSize: RFValue(12),
    fontWeight: '500',
    color: '#4caf50',
  },
  pendingButtonText: {
    fontSize: RFValue(12),
    fontWeight: '500',
    color: '#ff9800',
  },
  naButtonText: {
    fontSize: RFValue(12),
    fontWeight: '500',
    color: '#f44336',
  },
  selectedButtonText: {
    fontSize: RFValue(12),
    fontWeight: '500',
    color: GlobalStyles.colors.White,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.BorderColor,
    borderRadius: 8,
    minHeight: 80,
    padding: 12,
    textAlignVertical: 'top',
    backgroundColor: colors.bgcard,
    color: colors.text1,
    fontSize: RFValue(12),
  },
  submitButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 25,
    alignSelf: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  submitButtonText: {
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    fontSize: RFValue(14),
    fontWeight: '600',
  },
});
