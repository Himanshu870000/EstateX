import React, {useState, useContext} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
  Platform,
} from 'react-native';
import BackButton from '../../ReusableComponents/BackButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSelector, useDispatch } from 'react-redux';
import { ThemeContext } from '../../theme/ThemeProvider';
import { setCurrentVisit } from '../../redux/Slices/authSlice/authSlice';

type DetailItem = {
  label: string;
  value: string;
};

const data: DetailItem[] = [
  { label: "Booking ID", value: "0090" },
  { label: "Unit Number", value: "7b-203" },
  { label: "Type", value: "2BHK" },
  { label: "Customer ID", value: "CUST12345" },
  { label: "Super Built-up Area", value: "1,750 sq.ft" },
  { label: "Visit Date", value: "24/3/2025" },
  { label: "Visit Time", value: "11:00 AM" },
  { label: "CRM-Handover Person", value: "Manoj Desai" },
];

const UpcomingDetails: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();

  const visit_details = useSelector((state: any) => state.user.visits?.current_visit?.visit_details);
  // Based on actual Redux store structure: state.user.visits.visits.visits.upcoming (three levels deep!)
  const visitsData = useSelector((state: any) => state.user.visits);
  const upcomingVisits = visitsData?.visits?.visits?.upcoming;

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatTime = (time: string) => {
    const date = new Date(`1970-01-01T${time}`);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  const onPressCancel = () => {
    // Check if current_visit has data, if not, we need to set it first
    if (!visit_details && upcomingVisits && upcomingVisits.length > 0) {
      // No current visit set, use the first upcoming visit
      const firstVisit = upcomingVisits[0];
      
      // Set the current visit with the first upcoming visit data
      const currentVisitData = {
        visit_details: {
          visit_info: {
            visit_id: firstVisit.visit_id,
            visit_time: firstVisit.visit_time,
            visit_date: firstVisit.visit_date,
            status: firstVisit.status,
            crm_person: firstVisit.crm_person,
            feedBackStatus: firstVisit.feedBackStatus,
          },
          property_name: firstVisit.property_name,
          address: firstVisit.address,
          city: firstVisit.city,
          location: {
            latitude: firstVisit.latitude,
            longitude: firstVisit.longitude,
          },
          unit_details: {
            unit_number: firstVisit.unit_number,
            type: firstVisit.type,
            super_built_up_area: firstVisit.super_built_up_area,
            customer_id: firstVisit.customer_id,
          },
          booking_id: firstVisit.booking_id,
        }
      };
      
      dispatch(setCurrentVisit(currentVisitData));
      
      // Navigate to CancelVisit with the data
      const param: any = {
        visit_id: firstVisit.visit_id,
        property_name: firstVisit.property_name,
        type: firstVisit.type,
        address: firstVisit.address
      }
      navigation.navigate("CancelVisit", param);
      return;
    }
    
    // Get the current visit ID from visit_details
    const currentVisitId = visit_details?.visit_info?.visit_id;
    
    // Find the current visit from upcoming visits
    const currentVisit = upcomingVisits?.find((visit: any) => 
      visit.visit_id === currentVisitId
    );
    
    if (currentVisit) {
      // Create the proper current_visit structure with address
      const currentVisitData = {
        visit_details: {
          visit_info: {
            visit_id: currentVisit.visit_id,
            visit_time: currentVisit.visit_time,
            visit_date: currentVisit.visit_date,
            status: currentVisit.status,
            crm_person: currentVisit.crm_person,
            feedBackStatus: currentVisit.feedBackStatus,
          },
          property_name: currentVisit.property_name,
          address: currentVisit.address, // Use the address directly from upcoming visit
          city: currentVisit.city,
          location: {
            latitude: currentVisit.latitude,
            longitude: currentVisit.longitude,
          },
          unit_details: {
            unit_number: currentVisit.unit_number,
            type: currentVisit.type,
            super_built_up_area: currentVisit.super_built_up_area,
            customer_id: currentVisit.customer_id,
          },
          booking_id: currentVisit.booking_id,
        }
      };
      
      dispatch(setCurrentVisit(currentVisitData));
      
      const param: any = {
        visit_id: currentVisit.visit_id,
        property_name: currentVisit.property_name,
        type: currentVisit.type,
        address: currentVisit.address
      }
      navigation.navigate("CancelVisit", param)
    } else {
      // If we can't find the visit in upcoming array, try to add address to existing current_visit
      if (visit_details && upcomingVisits && upcomingVisits.length > 0) {
        // Try to find any visit with matching property name as fallback
        const matchingVisit = upcomingVisits.find((visit: any) => 
          visit.property_name === visit_details.property_name
        );
        
        if (matchingVisit) {
          // Update the current visit with address information
          const updatedCurrentVisit = {
            visit_details: {
              ...visit_details,
              address: matchingVisit.address || 'Address Not Available'
            }
          };
          
          dispatch(setCurrentVisit(updatedCurrentVisit));
        } else {
          // Last resort: use the first upcoming visit's address structure
          const firstUpcomingVisit = upcomingVisits[0];
          if (firstUpcomingVisit && firstUpcomingVisit.address) {
            const updatedCurrentVisit = {
              visit_details: {
                ...visit_details,
                address: firstUpcomingVisit.address
              }
            };
            
            dispatch(setCurrentVisit(updatedCurrentVisit));
          }
        }
      }
      
    const param: any = {
      visit_id: visit_details?.visit_info?.visit_id,
      property_name: visit_details?.property_name,
      type: visit_details?.unit_details?.type
    }
    navigation.navigate("CancelVisit", param)
    }
  }




  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View>
          <View style={styles.titleRow}>
            <BaseTextBold style={styles.title}>{visit_details?.property_name}</BaseTextBold>
            <TouchableOpacity
              onPress={() => {
                const lat = visit_details?.location?.latitude;
                const lng = visit_details?.location?.longitude;
                if (lat && lng) {
                  const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
                  Linking.openURL(url);
                }
              }}
            >
              <Image source={require('../../assets/SVGImages/Map/Map.png')}
                style={{ width: 90, height: 90, bottom: -20 }} />
            </TouchableOpacity>
          </View>
          <BaseText style={styles.bookingId}>Booking ID: {visit_details?.booking_id}</BaseText>
        </View>

        {/* First Card */}
        <Card>
          <View>
            <View style={styles.row}>
              <View style={styles.column}>
                <BaseTextBold style={styles.label}>{'Unit Number'}:</BaseTextBold>
                <BaseText style={styles.value}>{visit_details?.unit_details?.unit_number}</BaseText>
              </View>
              <View style={styles.column}>
                <BaseTextBold style={styles.label}>{'Type'}:</BaseTextBold>
                <BaseText style={styles.value}>{visit_details?.unit_details?.type}</BaseText>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.column}>
                <BaseTextBold style={styles.label}>{'Customer ID'}:</BaseTextBold>
                <BaseText style={styles.value}>{visit_details?.unit_details?.customer_id}</BaseText>
              </View>
              <View style={styles.column}>
                <BaseTextBold style={styles.label}>{'Super Built-up Area'}:</BaseTextBold>
                <BaseText style={styles.value}>{visit_details?.unit_details?.super_built_up_area}</BaseText>
              </View>
            </View>
          </View>
        </Card>

        {/* Visit Details Card */}
        <Card>
          <View>
            <View style={styles.headerRow}>
              <BaseTextBold style={styles.sectionTitle}>Visit Details</BaseTextBold>
              <View style={styles.upcomingButton}>
                <BaseTextBold style={styles.upcomingButtonBaseText}>Scheduled</BaseTextBold>
              </View>
            </View>

            <View style={styles.centerRow}>
              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={styles.valueText}>
                  {formatDate(visit_details?.visit_info?.visit_date)}
                </BaseTextBold>
                <BaseTextBold style={styles.labelText}>Visit Date</BaseTextBold>
              </View>

              <View style={styles.fixedInnerCard}>
                <BaseTextBold style={styles.valueText}>
                  {formatTime(visit_details?.visit_info?.visit_time)}
                </BaseTextBold>
                <BaseTextBold style={styles.labelText}>Visit Time</BaseTextBold>
              </View>
            </View>

            <View style={styles.centeredInnerCard}>
              <BaseTextBold style={styles.valueText}>
                {visit_details?.visit_info?.crm_person ? visit_details?.visit_info?.crm_person : '-'}
              </BaseTextBold>
              <BaseTextBold style={styles.labelText}>
                {'CRM-Handover Person'}
              </BaseTextBold>
            </View>

          </View>
        </Card>
      </ScrollView>

      {/* Fixed Bottom Buttons */}
      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => onPressCancel()}
        >
          <BaseTextBold style={styles.cancelButtonBaseText}>Cancel Visit</BaseTextBold>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rescheduleButton}
          onPress={() => {
            // Check if current_visit has data, if not, we need to set it first
            if (!visit_details && upcomingVisits && upcomingVisits.length > 0) {
              // No current visit set, use the first upcoming visit
              const firstVisit = upcomingVisits[0];
              
              // Set the current visit with the first upcoming visit data
              const currentVisitData = {
                visit_details: {
                  visit_info: {
                    visit_id: firstVisit.visit_id,
                    visit_time: firstVisit.visit_time,
                    visit_date: firstVisit.visit_date,
                    status: firstVisit.status,
                    crm_person: firstVisit.crm_person,
                    feedBackStatus: firstVisit.feedBackStatus,
                  },
                  property_name: firstVisit.property_name,
                  address: firstVisit.address,
                  city: firstVisit.city,
                  location: {
                    latitude: firstVisit.latitude,
                    longitude: firstVisit.longitude,
                  },
                  unit_details: {
                    unit_number: firstVisit.unit_number,
                    type: firstVisit.type,
                    super_built_up_area: firstVisit.super_built_up_area,
                    customer_id: firstVisit.customer_id,
                  },
                  booking_id: firstVisit.booking_id,
                }
              };
              
              dispatch(setCurrentVisit(currentVisitData));
              
              // Navigate to Reschedule with the data
              navigation.navigate("Reschedule");
              return;
            }
            
            // Get the current visit ID from visit_details
            const currentVisitId = visit_details?.visit_info?.visit_id;
            
            // Find the matching visit in upcoming array
            const currentVisit = upcomingVisits?.find((visit: any) => 
              visit.visit_id === currentVisitId
            );
            
            if (currentVisit) {
              // Create the proper current_visit structure with address
              const currentVisitData = {
                visit_details: {
                  visit_info: {
                    visit_id: currentVisit.visit_id,
                    visit_time: currentVisit.visit_time,
                    visit_date: currentVisit.visit_date,
                    status: currentVisit.status,
                    crm_person: currentVisit.crm_person,
                    feedBackStatus: currentVisit.feedBackStatus,
                  },
                  property_name: currentVisit.property_name,
                  address: currentVisit.address, // Use the address directly from upcoming visit
                  city: currentVisit.city,
                  location: {
                    latitude: currentVisit.latitude,
                    longitude: currentVisit.longitude,
                  },
                  unit_details: {
                    unit_number: currentVisit.unit_number,
                    type: currentVisit.type,
                    super_built_up_area: currentVisit.super_built_up_area,
                    customer_id: currentVisit.customer_id,
                  },
                  booking_id: currentVisit.booking_id,
                }
              };
              
              dispatch(setCurrentVisit(currentVisitData));
              navigation.navigate("Reschedule");
            } else {
              // If we can't find the visit in upcoming array, try to add address to existing current_visit
              if (visit_details && upcomingVisits && upcomingVisits.length > 0) {
                // Try to find any visit with matching property name as fallback
                const matchingVisit = upcomingVisits.find((visit: any) => 
                  visit.property_name === visit_details.property_name
                );
                
                if (matchingVisit) {
                  // Update the current visit with address information
                  const updatedCurrentVisit = {
                    visit_details: {
                      ...visit_details,
                      address: matchingVisit.address || 'Address Not Available'
                    }
                  };
                  
                  dispatch(setCurrentVisit(updatedCurrentVisit));
                } else {
                  // Last resort: use the first upcoming visit's address structure
                  const firstUpcomingVisit = upcomingVisits[0];
                  if (firstUpcomingVisit && firstUpcomingVisit.address) {
                    const updatedCurrentVisit = {
                      visit_details: {
                        ...visit_details,
                        address: firstUpcomingVisit.address
                      }
                    };
                    
                    dispatch(setCurrentVisit(updatedCurrentVisit));
                  }
                }
              }
              
              navigation.navigate("Reschedule");
            }
          }}
        >
          <BaseTextBold style={styles.rescheduleButtonBaseText}>Reschedule</BaseTextBold>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UpcomingDetails;

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.Light_Grey,
  },
  scrollContainer: {
    paddingHorizontal: 16,
    marginTop: -5,
    paddingBottom: 120,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginRight: 1,
    marginTop:Platform.OS === 'ios' ? 10 : 25
  },
  title: {
    fontSize: RFValue(18),
    color: colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal',
    
  },
  bookingId: {
    fontSize: RFValue(12),
    marginBottom: 35,
    color: colors.text1,
    marginTop: -30
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  column: {
    width: "48%",
  },
  label: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color:colors.text,
    marginTop: 6,
  },
  value: {
    fontSize: RFValue(12),
    fontWeight: "600",
    color: colors.text2,
    marginTop: 6,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: RFValue(14),
    color: colors.text,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  upcomingButton: {
    backgroundColor: GlobalStyles.colors.Dark_Orange,
    paddingVertical: Platform.OS === 'android' ? 2 : 7,
    paddingHorizontal: 16,
    borderRadius: 50,
  },
  upcomingButtonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(12),
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  fixedButtonContainer: {
    position: "absolute",
    bottom: 1,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: colors.background,
    padding: 16,
    borderTopWidth: 0.5,
    borderColor: "#ccc",
    elevation: 10,
  },
  rescheduleButton: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 10,
    borderRadius: 50,
    alignItems: "center",
  },
  rescheduleButtonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  cancelButton: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 10,
    borderRadius: 50,
    alignItems: "center",
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 1,
  },
  cancelButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  centerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  fixedInnerCard: {
    flex: 1,
    backgroundColor:colors.Light_Grey,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  centeredInnerCard: {
    backgroundColor: colors.Light_Grey,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  valueText: {
    fontSize: RFValue(18),
    fontFamily: 'SF Pro',
    color: colors.text5,
    marginBottom: 4,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'bold'
  },
  labelText: {
    fontSize: RFValue(12),
    color:colors.text
  },
});