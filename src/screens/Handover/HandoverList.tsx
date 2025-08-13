import React, { useContext } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    FlatList,
    Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import BackButton from '../../ReusableComponents/BackButton';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import SmartImage from '../../components/Common/SmartImage';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import { Picker } from '@react-native-picker/picker';

// SVG Imports
import TypeAIcon from '../../assets/SVGImages/handoverTag.svg';
import BuildingIcon from '../../assets/SVGImages/hangoverBanner.svg';
import HANDOVER_NO_DATA from '../../assets/SVGImages/handOverNoData.svg';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { useAppDispatch } from '../SplashScreen';
import { useSelector } from 'react-redux';
import { getHandoverData, HandoverProject, HandoverActionItem } from '../../redux/Slices/authSlice/thunk';
import { useAppSelector } from '../SplashScreen';
import Imagepath from '../../Utils/imagepath';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import { ThemeContext } from '../../theme/ThemeProvider';


const HandoverList = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const dashboardProjects = useSelector((state: any) => state.user.dashboardData?.projects_data || []);
  const handoverData = useSelector((state: any) => state.user.handoverData);
  const handoverLoading = useSelector((state: any) => state.user.handoverLoading);
  const handoverError = useSelector((state: any) => state.user.handoverError);
  const currentProjectId = useAppSelector((state: any) => state.user.currentProjectId);
   const { userInfo } = useSelector( (state: any) => state?.user);

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);
  // Build a mapping from propertyId to project_Id using project_name as the bridge
  const currentDashboardProject = dashboardProjects.find((p: any) => p.propertyId === currentProjectId);
  console.log('currentDashboardProject',currentDashboardProject)
  let selectedProject = undefined;
  if (currentDashboardProject) {
    selectedProject = handoverData?.find(
      (p: any) => p.project_Id === currentDashboardProject.propertyId && p.project_name === p.project_name
    );
  }
  // if (!selectedProject) {
  //   selectedProject = handoverData?.[0];
  // }
  console.log('HandoverList selectedProject', selectedProject);

  useFocusEffect(
    React.useCallback(() => {
      dispatch(getHandoverData({
        userEmail: userInfo?.customerData?.matchedUser?.Email
      }));
    }, [dispatch])
  );

  return (
    <View style={styles.container}>
      {/* Back + Title */}
      <View style={styles.header}>
        <BackButton onPress={() => navigation.navigate('DrawerNavigator')} />
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        <BaseTextBold style={styles.pageTitle}>
          Handover (Checklist for final handling over)
        </BaseTextBold>
        {/* Project Dropdown */}
        {/* Remove dropdown, as project is selected from Dashboard */}
        {handoverLoading ? (
          <View style={styles.shimmerWrapper}>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={styles.shimmer}
          shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
        />
      ))}
    </View>
        ) : handoverError ? (
          <BaseText style={{ color: 'red' }}>{handoverError}</BaseText>
        ) : !selectedProject ? (
          <View style={{ alignItems: 'center', marginTop: 60 }}>
            <Imagepath.HANDOVER_NO_DATA />
            <BaseTextBold style={{ fontSize: 20, marginBottom: 8, textAlign: 'center' }}>No Actions to show</BaseTextBold>
            <BaseText style={{ fontSize: 16, color: '#555', textAlign: 'center', maxWidth: 328 }}>
              You’ll see updates here once any handover tasks need your attention.
            </BaseText>
          </View>
        ) : (
          <>
            <LinearGradient colors={['#3A0CA3', '#0077B6']} style={styles.projectCard}>
              {selectedProject.project_image_url ? (
                <SmartImage
                  source={selectedProject.project_image_url}
                  style={styles.projectImage}
                  showLoader={true}
                  useDataUrl={false}
                  onLoad={() => console.log('Project image loaded successfully:', selectedProject.project_name)}
                  onError={(error) => console.error('Project image failed to load:', selectedProject.project_name, error)}
                />
              ) : (
                <BuildingIcon width={90} height={90} style={styles.projectImage} />
              )}
              <View style={styles.projectInfo}>
                <BaseTextBold style={styles.projectName}>{selectedProject.project_name}</BaseTextBold>
                <BaseText style={styles.projectLocation}>{selectedProject.address}</BaseText>
              </View>
            </LinearGradient>
            {/* Show all action_items for the current project */}
            {selectedProject.action_items?.map((actionItem: any, idx: number) => (
              <View key={idx} style={styles.card}>
                <TouchableOpacity
                style={{paddingBottom:10}}
                onPress={() => {
                  navigation.navigate('HandoverChecklist', {
                    actionsData: actionItem.actions_data,
                    handover_id: selectedProject.project_Id || '',
                    action_name: actionItem.action_name,
                    status: actionItem.status,
                  });
                }}>
                  <BaseTextBold style={styles.cardTitle}>{actionItem.action_name}</BaseTextBold>
                  <BaseText style={styles.cardSubtitle}>
                    {actionItem.actions_data?.length === 0
                      ? 'No action items required'
                      : `${actionItem.actions_data.length} action items required`}
                  </BaseText>
                  {actionItem.status === 'Completed' && (
                    <View style={styles.completedBadge}>
                      <BaseText style={styles.completedBaseText}>Completed</BaseText>
                    </View>
                  )}
                </TouchableOpacity>
                <TypeAIcon width={80} height={80} style={{ position: 'absolute', bottom: 0, right: 10 }} />
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
};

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
        marginBottom: 25,
        marginTop: 70,
        color:colors.text1,
        fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
    },
    projectCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
    },
    projectImagePlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 6,
        marginRight: 12,
    },
    projectInfo: {
        flex: 1,
    },
    projectName: {
        fontSize: RFValue(15),
        color: GlobalStyles.colors.White,
        marginBottom: 4,
    },
    projectLocation: {
        fontSize: RFValue(13),
        color:GlobalStyles.colors.Light_Grey,
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    card: {
        backgroundColor:colors.bgcard,
        borderColor:colors.BorderColor,
        borderWidth:1,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 2,
        shadowColor: GlobalStyles.colors.Black,
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        height: 114,
        marginVertical: 10,
    },
    cardTitle: {
        fontSize: RFValue(14),
        fontWeight: '600',
        color:colors.text1,
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: RFValue(11),
        color:colors.text3
    },
    completedBadge: {
        backgroundColor: GlobalStyles.colors.Primary_Green,
        paddingHorizontal: 12,
        borderRadius: 16,
        marginTop: 8,
        alignSelf: 'flex-start',
        bottom:3,
    },
    completedBaseText: {
        color: GlobalStyles.colors.White,
        fontSize: RFValue(10),
        fontWeight: '600',
    },
    projectImage: {
        marginRight: 12,
        width: 90,
        height: 90,
        borderRadius: 8,
    },
     shimmerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  shimmer: {
    height: 120,
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
  },
});

export default HandoverList;
