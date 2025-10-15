import React, { useState, useContext, useCallback } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  RefreshControl,
} from "react-native";
import BackButton from "../../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import BaseText from "../Common/BaseText";
import BaseTextBold from "../Common/BaseTextBold";
import SmartImage from "../Common/SmartImage";
import EmptyList from "../../ReusableComponents/EmptyList"; 
import { RFValue } from "react-native-responsive-fontsize";
import { useSelector } from "react-redux";
import { ThemeContext } from '../../theme/ThemeProvider';
import { openLocation } from "../../Utils/Helper";


const UpcomingProjects = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const {projects} = useSelector((state: any) => state.user);

  // console.log(projects);

    const { colors } = useContext(ThemeContext);
    const styles = style(colors);

    const onRefresh = useCallback(() => {
      setRefreshing(true);
      // Since this screen gets data from Redux store, we'll just simulate refresh
      // In a real app, you might want to dispatch an action to refresh data
      setTimeout(() => {
        setRefreshing(false);
      }, 1000);
    }, []);



  

  const renderItem = ({ item, index }: any) => {
    const isExpanded = expandedIndex === index;

    return (
      <Card key={index} style={styles.card}>
        <View>
          {item?.banner_image_url ? (
            <SmartImage
              source={item.banner_image_url}
              style={{width:'100%', height:125, borderRadius:12}}
              showLoader={true}
              useDataUrl={false}
              onLoad={() => {
                // console.log('Project image loaded successfully:', item?.project_Name)
              }}
              onError={(error) => console.error('Project image failed to load:', item?.project_Name, error)}
            />
          ) : (
            <View style={{width:'100%', height:125, borderRadius:12, backgroundColor: GlobalStyles.colors.Light_Grey, justifyContent: 'center', alignItems: 'center'}}>
              <Imagepath.BUILDING_3_SVG width={60} height={60} />
            </View>
          )}
          <BaseTextBold style={styles.title}>{item?.project_Name}</BaseTextBold>

          {!isExpanded ? (
            <View style={styles.locationAndReadMore}>
              <TouchableOpacity onPress={()=>openLocation('','',item?.city)} style={styles.locationRow}>
                { colors?.currentTheme=='light' ?<Imagepath.LOCATION_EVENT_SVG />:<Imagepath.LOCATION_WHITE_SVG/>}
                <BaseText style={styles.location}>{item?.city}</BaseText>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setExpandedIndex(index)}>
                <BaseTextBold style={styles.readToggle}>Read More</BaseTextBold>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <TouchableOpacity onPress={()=>openLocation('','',item?.city)} style={styles.locationRow}>
                {colors.currentTheme=='light' ? <Imagepath.LOCATION_EVENT_SVG />: <Imagepath.LocationEvent_D />}
                <BaseText style={styles.location}>{item.city}</BaseText>
              </TouchableOpacity>
              <BaseText style={styles.description}>{item.description}</BaseText>
              <View style={styles.readToggleContainer}>
                <TouchableOpacity onPress={() => setExpandedIndex(null)}>
                  <BaseTextBold style={styles.readToggle}>Read Less</BaseTextBold>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Card>
    ); 
  };

  return (
    <View style={styles.fullScreen}>
      <BackButton onPress={() => navigation.goBack()} />
      <FlatList
        data={projects?.upcoming_projects || []} // Replace with API response in real case
        renderItem={renderItem}
        keyExtractor={(_, index) => index.toString()}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[GlobalStyles.colors.Dark_Blue]}
            tintColor={GlobalStyles.colors.Dark_Blue}
          />
        }
        ListHeaderComponent={
          <BaseTextBold style={styles.heading}>Upcoming Projects</BaseTextBold>
        }
        ListEmptyComponent={
          <EmptyList
            title="No Upcoming Projects"
            description="There are no upcoming projects at the moment. Please check back soon for new launches."
            SvgIcon={Imagepath.UpcomingProject}
          />
        }
      />
    </View>
  );
};

export default UpcomingProjects;

const style = (colors: any) => StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey
  },
  container: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  heading: {
    marginTop: '12%',
    marginBottom: 10,
    marginLeft: 4,
    fontSize: RFValue(18),
    color:colors.text,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  card: {
    marginBottom: 16,
    padding: 14,
    borderRadius: 10,
    backgroundColor:colors.bgcard,
    borderColor:colors.card,
    borderWidth:1
  },
  title: {
    fontSize: RFValue(14),
    marginTop: Platform.OS === 'ios' ? 15 : 12,
    color:colors.text,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  locationAndReadMore: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop:Platform.OS === 'ios' ? 10 : 0
  },
  location: {
    fontSize: RFValue(12),
    color:colors.text2,
    marginLeft: 6,
  
  },
  readToggle: {
    color: GlobalStyles.colors.Primary_Blue,
    fontSize: RFValue(12),
    paddingBottom: 1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal',
    marginTop:Platform.OS === 'ios' ? 10 : 0
  },
  readToggleContainer: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  description: {
    fontSize: RFValue(12),
    color: colors.text3,
    lineHeight: 20,
    marginTop: 4,
  },
});
