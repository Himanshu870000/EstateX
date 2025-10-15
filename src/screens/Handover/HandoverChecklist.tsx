import React, { useContext, useState, useEffect, useRef } from 'react';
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
  const [requestId, setRequestId] = useState<number>(0);
  const [currentRequestId, setCurrentRequestId] = useState<number>(0);
  const currentRequestRef = useRef<number>(0);

  // Get project list from dashboard data or use default
  const dashboardProjects = useAppSelector((state: any) => state.user.dashboardData?.projects_data || []);
  const projectList = dashboardProjects.map((project: any) => project.project_name).filter(Boolean);
  
  // Get selectedProject from route params if available (for backward compatibility)
  const routeSelectedProject = (route.params as any)?.selectedProject;

  // Debug: Log project selection changes
  useEffect(() => {
    // console.log('Project Selection Debug:', {
      //   selectedProject,
      //   projectList,
      //   routeSelectedProject,
      //   userEmail,
      //   projectListLength: projectList.length
    //   });
  }, [selectedProject, projectList, routeSelectedProject, userEmail]);

  useEffect(() => {
    // If we have a selectedProject from route params, use it
    if (routeSelectedProject) {
      setSelectedProject(routeSelectedProject);
    } else if (projectList.length > 0 && !selectedProject) {
      // Only set if we don't already have a selectedProject and we have projects
      setSelectedProject(projectList[0]);
    }
  }, [routeSelectedProject, projectList, selectedProject]);

  useEffect(() => {
    if (userEmail && selectedProject && selectedProject.trim() !== '') {
      // console.log('Making API call for project:', selectedProject);
      // Clear previous responses when project changes
      setResponses({});
      // Increment request ID to ensure fresh data
      const newRequestId = requestId + 1;
      setRequestId(newRequestId);
      setCurrentRequestId(newRequestId);
      currentRequestRef.current = newRequestId;
      // Add a small delay to ensure state is updated
      setTimeout(() => {
        // Only make the API call if this is still the current request
        if (currentRequestRef.current === newRequestId) {
          // Fetch new handover data for the selected project
          dispatch(getNewHandoverData({ userEmail, selectedProject }));
        }
      }, 100);
    } else {
      // console.log('Skipping API call:', { userEmail, selectedProject });
    }
  }, [userEmail, selectedProject]);

  // Debug: Log API response data
  useEffect(() => {
    if (newHandoverData) {
      // console.log('API Response Debug:', {
        //   projectName: newHandoverData.projectDetails?.projectName,
        //   selectedProject,
        //   checklistItemsCount: newHandoverData.checklistItems?.length,
        //   isLoading: newHandoverLoading,
        //   hasError: !!newHandoverError,
        //   isMatching: newHandoverData.projectDetails?.projectName === selectedProject,
        //   requestId,
        //   currentRequestId
      //   });
      
      // Check if the response matches the selected project using new logic
      const projectExistsInResponse = newHandoverData.projectName?.includes(selectedProject);
      const projectDetailsMatch = newHandoverData.projectDetails?.projectName === selectedProject;
      const hasValidProjectData = projectDetailsMatch || (projectExistsInResponse && selectedProject.trim() !== '');
      
      if (!hasValidProjectData && selectedProject.trim() !== '') {
        console.warn('Project mismatch detected!', {
          expected: selectedProject,
          received: newHandoverData.projectDetails?.projectName,
          projectExistsInArray: projectExistsInResponse,
          projectNameArray: newHandoverData.projectName,
          requestId,
          currentRequestId
        });
        
        // Clear the mismatched data to prevent showing wrong project data
        if (currentRequestRef.current === currentRequestId) {
          // console.log('Clearing mismatched data for project:', selectedProject);
          // Don't clear the data immediately, let the user see the issue
          // The shouldShowData check will handle this
        }
      } else if (!projectDetailsMatch && projectExistsInResponse) {
        // console.log('✅ Project exists in response but projectDetails is empty - this is handled gracefully', {
        //   selectedProject,
        //   projectNameArray: newHandoverData.projectName,
        //   checklistItemsCount: newHandoverData.checklistItems?.length || 0
        //   });
      }
    }
  }, [newHandoverData, selectedProject, newHandoverLoading, newHandoverError, requestId, currentRequestId]);

  // Debug: Log checklist items structure
  useEffect(() => {
    if (newHandoverData?.checklistItems) {
      // console.log('Checklist Items Debug:', {
        //   items: newHandoverData.checklistItems,
        //   count: newHandoverData.checklistItems.length,
        //   structure: newHandoverData.checklistItems.map(item => ({
          //   section: item.section,
          //   location: item.location,
          //   questionId: item.questionId,
          //   hasId: !!item.questionId
        //   }))
      //   });
    }
  }, [newHandoverData]);

  // Only show data that matches the current request and selected project
  // Handle case where projectDetails is empty but projectName array contains the project
  const projectExistsInResponse = newHandoverData?.projectName?.includes(selectedProject);
  const projectDetailsMatch = newHandoverData?.projectDetails?.projectName === selectedProject;
  const hasValidProjectData = projectDetailsMatch || (projectExistsInResponse && selectedProject.trim() !== '');
  
  const shouldShowData = newHandoverData && 
    hasValidProjectData &&
    !newHandoverLoading;

  // Check if handover is already submitted
  // Note: This property might not exist in the current API response
  const isHandoverSubmitted = (newHandoverData?.projectDetails as any)?.isHandoverSubmitted === true;

  const handleProjectChange = (newProject: string) => {
    // console.log('Project changed from', selectedProject, 'to', newProject);
    setSelectedProject(newProject);
    // Clear responses immediately when project changes
    setResponses({});
  };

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

    // console.log('Submitting handover data:', submitPayload);
    // console.log('HandoverQuestion IDs being sent:', apiResponses.map(r => r.handoverQuestion));
    
    dispatch(submitHandoverData(submitPayload))
      .unwrap()
      .then((result) => {
        // console.log('Submit success:', result);
        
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
                onSelect={handleProjectChange}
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
          {newHandoverLoading ? (
            <View style={styles.loadingCard}>
              <BaseText style={styles.loadingText}>Loading project details...</BaseText>
            </View>
          ) : shouldShowData ? (
            <View style={styles.projectCard}>
              {newHandoverData.projectDetails?.image ? (
                <SmartImage
                  source={newHandoverData.projectDetails.image}
                  style={styles.projectImage}
                  resizeMode="cover"
                  onLoad={() => {
                    // console.log('Project image loaded successfully:', newHandoverData.projectDetails?.projectName)
                  }}
                  onError={(error) => console.error('Project image failed to load:', newHandoverData.projectDetails?.projectName, error)}
                  showLoader={true}
                />
              ) : (
                <View style={styles.projectImagePlaceholder}>
                  <Imagepath.HANDOVER_HOME_SVG />
                </View>
              )}
              <View style={styles.projectInfo}>
                <BaseTextBold style={styles.projectName}>
                  {newHandoverData.projectDetails?.projectName || selectedProject}
                </BaseTextBold>
                <BaseText style={styles.projectSubtitle}>
                  Project Name: {newHandoverData.projectDetails?.projectName || selectedProject}
                </BaseText>
              </View>
            </View>
          ) : null}

          {/* Checklist Items */}
          {newHandoverLoading ? (
            <View style={styles.loadingCard}>
              <BaseText style={styles.loadingText}>Loading checklist items...</BaseText>
            </View>
          ) : shouldShowData && isHandoverSubmitted ? (
            <View style={styles.submittedCard}>
              <BaseText style={styles.submittedText}>
                Response is already submitted for this project.
              </BaseText>
            </View>
          ) : shouldShowData && newHandoverData?.checklistItems && newHandoverData.checklistItems.length > 0 ? (
            newHandoverData.checklistItems.map((item, index) => {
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
            })
          ) : shouldShowData && newHandoverData?.checklistItems && newHandoverData.checklistItems.length === 0 ? (
            <View style={styles.noDataCard}>
              <BaseText style={styles.noDataText}>No checklist items available for this project.</BaseText>
              <BaseText style={styles.noDataSubtext}>
                The project "{selectedProject}" exists but has no handover checklist items configured.
              </BaseText>
            </View>
          ) : newHandoverData && !newHandoverLoading && !hasValidProjectData ? (
            <View style={styles.errorCard}>
              <BaseText style={styles.errorText}>
                Data mismatch detected. Expected: {selectedProject}
              </BaseText>
              <BaseText style={styles.errorSubtext}>
                Received: {newHandoverData.projectDetails?.projectName || 'Unknown'}
                {!newHandoverData.projectDetails?.projectName && newHandoverData.projectName?.length > 0 && 
                  ` (Available: ${newHandoverData.projectName.join(', ')})`
                }
              </BaseText>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={() => {
                  // console.log('Manual retry triggered for project:', selectedProject);
                  setRequestId(prev => prev + 1);
                  setCurrentRequestId(prev => prev + 1);
                  currentRequestRef.current = currentRequestId + 1;
                  setTimeout(() => {
                    dispatch(getNewHandoverData({ userEmail, selectedProject }));
                  }, 100);
                }}
              >
                <BaseText style={styles.retryButtonText}>Retry</BaseText>
              </TouchableOpacity>
            </View>
          ) : !selectedProject || selectedProject.trim() === '' ? (
            <View style={styles.noDataCard}>
              <BaseText style={styles.noDataText}>Please select a project to view handover checklist.</BaseText>
            </View>
          ) : null}

          {/* Submit Button */}
          {shouldShowData && !isHandoverSubmitted && newHandoverData?.checklistItems && newHandoverData.checklistItems.length > 0 && selectedProject && (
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
  loadingCard: {
    backgroundColor: colors.bgcard,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  loadingText: {
    fontSize: RFValue(14),
    color: colors.text2,
    textAlign: 'center',
  },
  noDataCard: {
    backgroundColor: colors.bgcard,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  noDataText: {
    fontSize: RFValue(14),
    color: colors.text2,
    textAlign: 'center',
  },
  noDataSubtext: {
    fontSize: RFValue(12),
    color: colors.text2,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.8,
  },
  submittedCard: {
    backgroundColor: colors.bgcard,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    borderColor: '#4caf50',
    borderWidth: 2,
  },
  submittedText: {
    fontSize: RFValue(16),
    color: '#4caf50',
    textAlign: 'center',
    fontWeight: '600',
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
  errorCard: {
    backgroundColor: '#ffebee',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    borderColor: '#f44336',
    borderWidth: 1,
  },
  errorText: {
    fontSize: RFValue(14),
    color: '#d32f2f',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: RFValue(12),
    color: '#d32f2f',
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retryButtonText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(12),
    fontWeight: '600',
  },
});
