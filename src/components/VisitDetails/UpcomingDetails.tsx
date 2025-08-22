import React, {useState, useContext, useEffect} from 'react';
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
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {useSelector, useDispatch} from 'react-redux';
import {ThemeContext} from '../../theme/ThemeProvider';
import {setCurrentVisit} from '../../redux/Slices/authSlice/authSlice';

type DetailItem = {
  label: string;
  value: string;
};


const UpcomingDetails: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();

  const visit_details = useSelector(
    (state: any) => state.user.visits?.current_visit?.visit_details,
  );
  const visits = useSelector((state: any) => state.user.visits);
  const upcomingVisits = visits?.visits?.visits?.upcoming;
  
  // Check other potential data sources for unit details
  const projects = useSelector((state: any) => state.user.projects);
  const bookings = useSelector((state: any) => state.user.bookingData);
  const dashboardData = useSelector((state: any) => state.user.dashboardData);
  
  console.log('🔍 UpcomingDetails - Other Redux slices:');
  console.log('  - projects:', projects);
  console.log('  - bookings:', bookings);
  console.log('  - dashboardData:', dashboardData);
  
  // Detailed debugging of projects data
  if (projects) {
    console.log('🔍 UpcomingDetails - Projects detailed breakdown:');
    if (projects.upcoming_projects && projects.upcoming_projects.length > 0) {
      console.log('  - First upcoming project:', projects.upcoming_projects[0]);
      console.log('  - Upcoming project keys:', Object.keys(projects.upcoming_projects[0]));
    }
    if (projects.projects && projects.projects.length > 0) {
      console.log('  - First project:', projects.projects[0]);
      console.log('  - Project keys:', Object.keys(projects.projects[0]));
    }
  }
  
  // Detailed debugging of bookings data
  if (bookings) {
    console.log('🔍 UpcomingDetails - Bookings detailed breakdown:');
    if (bookings.booking_data) {
      console.log('  - Booking data:', bookings.booking_data);
      console.log('  - Booking data keys:', Object.keys(bookings.booking_data));
      if (bookings.booking_data.unit_details) {
        console.log('  - Unit details in booking:', bookings.booking_data.unit_details);
      }
    }
    if (bookings.bookings && bookings.bookings.length > 0) {
      console.log('  - First booking:', bookings.bookings[0]);
      console.log('  - Booking keys:', Object.keys(bookings.bookings[0]));
    }
  }
  
  // Detailed debugging of dashboard data
  if (dashboardData) {
    console.log('🔍 UpcomingDetails - Dashboard data detailed breakdown:');
    if (dashboardData.projects_data && dashboardData.projects_data.length > 0) {
      console.log('  - First dashboard project:', dashboardData.projects_data[0]);
      console.log('  - Dashboard project keys:', Object.keys(dashboardData.projects_data[0]));
    }
  }

  // Debug logging to understand the data structure
  console.log('🔍 UpcomingDetails - visit_details:', visit_details);
  console.log('🔍 UpcomingDetails - upcomingVisits:', upcomingVisits);
  console.log('🔍 UpcomingDetails - first upcoming visit:', upcomingVisits?.[0]);
  
  // Debug the full visits structure
  console.log('🔍 UpcomingDetails - Full visits state:', visits);
  console.log('🔍 UpcomingDetails - visits.visits:', visits?.visits);
  console.log('🔍 UpcomingDetails - visits.visits.visits:', visits?.visits?.visits);
  
  // Check if there are other visit types with unit details
  if (visits?.visits?.visits) {
    const allVisits = visits.visits.visits;
    console.log('🔍 UpcomingDetails - All visit types available:', Object.keys(allVisits));
    
    // Check completed visits for unit details
    if (allVisits.completed && allVisits.completed.length > 0) {
      console.log('🔍 UpcomingDetails - First completed visit:', allVisits.completed[0]);
    }
    
    // Check if there's a general visits array
    if (allVisits.visits && allVisits.visits.length > 0) {
      console.log('🔍 UpcomingDetails - First general visit:', allVisits.visits[0]);
    }
  }
  
  // Check if there are other data sources in the visits state
  console.log('🔍 UpcomingDetails - Other data sources in visits state:');
  console.log('  - visitQueries:', visits?.visitQueries);
  console.log('  - submittedFeedBack:', visits?.submittedFeedBack);
  console.log('  - projectName:', visits?.projectName);
  console.log('  - current_visit:', visits?.current_visit);
  
  // Check if we have project data that might contain unit details
  if (visits?.projectName && visits.projectName.length > 0) {
    console.log('🔍 UpcomingDetails - Project data available:', visits.projectName[0]);
  }

  // More detailed debugging of the first upcoming visit
  if (upcomingVisits?.[0]) {
    const firstVisit = upcomingVisits[0];
    console.log('🔍 UpcomingDetails - First visit detailed breakdown:');
    console.log('  - visit_id:', firstVisit.visit_id);
    console.log('  - property_name:', firstVisit.property_name);
    console.log('  - address:', firstVisit.address);
    console.log('  - crm_person:', firstVisit.crm_person);
    console.log('  - All available keys:', Object.keys(firstVisit));
    
    // Check for unit-related fields
    if (firstVisit.unit_details) {
      console.log('  - unit_details:', firstVisit.unit_details);
    }
    if (firstVisit.unit_number) {
      console.log('  - unit_number:', firstVisit.unit_number);
    }
    if (firstVisit.type) {
      console.log('  - type:', firstVisit.type);
    }
    if (firstVisit.super_built_up_area) {
      console.log('  - super_built_up_area:', firstVisit.super_built_up_area);
    }
    if (firstVisit.customer_id) {
      console.log('  - customer_id:', firstVisit.customer_id);
    }
    if (firstVisit.booking_id) {
      console.log('  - booking_id:', firstVisit.booking_id);
    }
  }

  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  // Auto-sync missing data when component mounts
  useEffect(() => {
    if (visit_details && upcomingVisits && upcomingVisits.length > 0) {
      // Check if we have missing data
      const hasMissingData = !visit_details.unit_details?.unit_number || 
                             !visit_details.unit_details?.type || 
                             !visit_details.unit_details?.super_built_up_area || 
                             !visit_details.unit_details?.customer_id ||
                             !visit_details.booking_id;

      if (hasMissingData) {
        console.log('🔍 UpcomingDetails - Auto-syncing missing data...');
        
        // First, try to find the exact matching visit by visit_id
        let matchingVisit = upcomingVisits.find(
          (visit: any) => visit.visit_id === visit_details.visit_info?.visit_id
        );
        
        // If not found by visit_id, try by property name
        if (!matchingVisit) {
          matchingVisit = upcomingVisits.find(
            (visit: any) => visit.property_name === visit_details.property_name
          );
        }
        
        // If still not found, use the first upcoming visit
        if (!matchingVisit) {
          matchingVisit = upcomingVisits[0];
        }

        if (matchingVisit) {
          console.log('🔍 UpcomingDetails - Found matching visit for sync:', matchingVisit);
          
          // Try to find unit details from other sources
          let unitDetails = {
            unit_number: 'N/A',
            type: 'N/A',
            super_built_up_area: 'N/A',
            customer_id: 'N/A'
          };
          
          // Check if the matching visit has unit details
          if (matchingVisit.unit_details) {
            unitDetails = {
              unit_number: matchingVisit.unit_details.unit_number || 'N/A',
              type: matchingVisit.unit_details.type || 'N/A',
              super_built_up_area: matchingVisit.unit_details.super_built_up_area || 'N/A',
              customer_id: matchingVisit.unit_details.customer_id || 'N/A'
            };
          }
          
          // Check if the matching visit has direct unit fields
          if (matchingVisit.unit_number || matchingVisit.type || matchingVisit.super_built_up_area || matchingVisit.customer_id) {
            unitDetails = {
              unit_number: matchingVisit.unit_number || unitDetails.unit_number,
              type: matchingVisit.type || unitDetails.type,
              super_built_up_area: matchingVisit.super_built_up_area || unitDetails.super_built_up_area,
              customer_id: matchingVisit.customer_id || unitDetails.customer_id
            };
          }
          
          // Try to find unit details from other visit types
          if (visits?.visits?.visits) {
            const allVisits = visits.visits.visits;
            
            // Check completed visits for the same property
            if (allVisits.completed && allVisits.completed.length > 0) {
              const completedVisit = allVisits.completed.find(
                (visit: any) => visit.property_name === visit_details.property_name
              );
              if (completedVisit) {
                console.log('🔍 UpcomingDetails - Found unit details in completed visit:', completedVisit);
                if (completedVisit.unit_details) {
                  unitDetails = {
                    unit_number: completedVisit.unit_details.unit_number || unitDetails.unit_number,
                    type: completedVisit.unit_details.type || unitDetails.type,
                    super_built_up_area: completedVisit.unit_details.super_built_up_area || unitDetails.super_built_up_area,
                    customer_id: completedVisit.unit_details.customer_id || unitDetails.customer_id
                  };
                }
              }
            }
          }
          
          // Try to find unit details from projects data
          if (projects && Array.isArray(projects)) {
            console.log('🔍 UpcomingDetails - Searching projects for unit details...');
            const matchingProject = projects.find(
              (project: any) => project.name === visit_details.property_name || 
                               project.property_name === visit_details.property_name
            );
            if (matchingProject) {
              console.log('🔍 UpcomingDetails - Found matching project:', matchingProject);
              if (matchingProject.unit_details) {
                unitDetails = {
                  unit_number: matchingProject.unit_details.unit_number || unitDetails.unit_number,
                  type: matchingProject.unit_details.type || unitDetails.type,
                  super_built_up_area: matchingProject.unit_details.super_built_up_area || unitDetails.super_built_up_area,
                  customer_id: matchingProject.unit_details.customer_id || unitDetails.customer_id
                };
              }
            }
          }
          
          // Try to find unit details from projects.upcoming_projects
          if (projects?.upcoming_projects && Array.isArray(projects.upcoming_projects)) {
            console.log('🔍 UpcomingDetails - Searching upcoming_projects for unit details...');
            const matchingUpcomingProject = projects.upcoming_projects.find(
              (project: any) => project.name === visit_details.property_name || 
                               project.property_name === visit_details.property_name ||
                               project.project_name === visit_details.property_name
            );
            if (matchingUpcomingProject) {
              console.log('🔍 UpcomingDetails - Found matching upcoming project:', matchingUpcomingProject);
              if (matchingUpcomingProject.unit_details) {
                unitDetails = {
                  unit_number: matchingUpcomingProject.unit_details.unit_number || unitDetails.unit_number,
                  type: matchingUpcomingProject.unit_details.type || unitDetails.type,
                  super_built_up_area: matchingUpcomingProject.unit_details.super_built_up_area || unitDetails.super_built_up_area,
                  customer_id: matchingUpcomingProject.unit_details.customer_id || unitDetails.customer_id
                };
              }
            }
          }
          
          // Try to find unit details from projects.projects
          if (projects?.projects && Array.isArray(projects.projects)) {
            console.log('🔍 UpcomingDetails - Searching projects.projects for unit details...');
            const matchingProject = projects.projects.find(
              (project: any) => project.name === visit_details.property_name || 
                               project.property_name === visit_details.property_name ||
                               project.project_name === visit_details.property_name
            );
            if (matchingProject) {
              console.log('🔍 UpcomingDetails - Found matching project:', matchingProject);
              if (matchingProject.unit_details) {
                unitDetails = {
                  unit_number: matchingProject.unit_details.unit_number || unitDetails.unit_number,
                  type: matchingProject.unit_details.type || unitDetails.type,
                  super_built_up_area: matchingProject.unit_details.super_built_up_area || unitDetails.super_built_up_area,
                  customer_id: matchingProject.unit_details.customer_id || unitDetails.customer_id
                };
              }
            }
          }
          
          // Try to find unit details from bookings data
          if (bookings && Array.isArray(bookings)) {
            console.log('🔍 UpcomingDetails - Searching bookings for unit details...');
            const matchingBooking = bookings.find(
              (booking: any) => booking.property_name === visit_details.property_name ||
                               booking.project === visit_details.property_name
            );
            if (matchingBooking) {
              console.log('🔍 UpcomingDetails - Found matching booking:', matchingBooking);
              if (matchingBooking.unit_details) {
                unitDetails = {
                  unit_number: matchingBooking.unit_details.unit_number || unitDetails.unit_number,
                  type: matchingBooking.unit_details.type || unitDetails.type,
                  super_built_up_area: matchingBooking.unit_details.super_built_up_area || unitDetails.super_built_up_area,
                  customer_id: matchingBooking.unit_details.customer_id || unitDetails.customer_id
                };
              }
            }
          }
          
          // Try to find unit details from bookings.booking_data
          if (bookings?.booking_data) {
            console.log('🔍 UpcomingDetails - Searching bookings.booking_data for unit details...');
            if (bookings.booking_data.property_name === visit_details.property_name ||
                bookings.booking_data.project === visit_details.property_name) {
              console.log('🔍 UpcomingDetails - Found matching booking data:', bookings.booking_data);
              if (bookings.booking_data.unit_details) {
                unitDetails = {
                  unit_number: bookings.booking_data.unit_details.unit_number || unitDetails.unit_number,
                  type: bookings.booking_data.unit_details.type || unitDetails.type,
                  super_built_up_area: bookings.booking_data.unit_details.super_built_up_area || unitDetails.super_built_up_area,
                  customer_id: bookings.booking_data.unit_details.customer_id || unitDetails.customer_id
                };
              }
            }
          }
          
          // Try to find unit details from dashboard data
          if (dashboardData?.projects_data && Array.isArray(dashboardData.projects_data)) {
            console.log('🔍 UpcomingDetails - Searching dashboard projects_data for unit details...');
            const matchingDashboardProject = dashboardData.projects_data.find(
              (project: any) => project.name === visit_details.property_name || 
                               project.property_name === visit_details.property_name ||
                               project.project_name === visit_details.property_name
            );
            if (matchingDashboardProject) {
              console.log('🔍 UpcomingDetails - Found matching dashboard project:', matchingDashboardProject);
              if (matchingDashboardProject.unit_details) {
                unitDetails = {
                  unit_number: matchingDashboardProject.unit_details.unit_number || unitDetails.unit_number,
                  type: matchingDashboardProject.unit_details.type || unitDetails.type,
                  super_built_up_area: matchingDashboardProject.unit_details.super_built_up_area || unitDetails.super_built_up_area,
                  customer_id: matchingDashboardProject.unit_details.customer_id || unitDetails.customer_id
                };
              }
            }
          }
          
          // Update the current visit with missing data
          const updatedCurrentVisit = {
            visit_details: {
              ...visit_details,
              address: matchingVisit.address || visit_details.address,
              city: matchingVisit.city || visit_details.city,
              location: {
                latitude: matchingVisit.latitude || visit_details.location?.latitude,
                longitude: matchingVisit.longitude || visit_details.location?.longitude,
              },
              unit_details: unitDetails,
              booking_id: matchingVisit.booking_id || visit_details.booking_id || 'N/A',
            },
          };

          console.log('🔍 UpcomingDetails - Dispatching updated visit data:', updatedCurrentVisit);
          dispatch(setCurrentVisit(updatedCurrentVisit));
        }
      }
    }
  }, [visit_details, upcomingVisits, visits, projects, bookings, dispatch]);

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
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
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
            unit_number: firstVisit.unit_number || firstVisit.unit_details?.unit_number,
            type: firstVisit.type || firstVisit.unit_details?.type,
            super_built_up_area: firstVisit.super_built_up_area || firstVisit.unit_details?.super_built_up_area,
            customer_id: firstVisit.customer_id || firstVisit.unit_details?.customer_id,
          },
          booking_id: firstVisit.booking_id,
        },
      };

      dispatch(setCurrentVisit(currentVisitData));

      // Navigate to CancelVisit with the data
      const param: any = {
        visit_id: firstVisit.visit_id,
        property_name: firstVisit.property_name,
        type: firstVisit.type || firstVisit.unit_details?.type,
        address: firstVisit.address,
      };
      navigation.navigate('CancelVisit', param);
      return;
    }

    // Get the current visit ID from visit_details
    const currentVisitId = visit_details?.visit_info?.visit_id;

    // Find the current visit from upcoming visits
    const currentVisit = upcomingVisits?.find(
      (visit: any) => visit.visit_id === currentVisitId,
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
            unit_number: currentVisit.unit_number || currentVisit.unit_details?.unit_number,
            type: currentVisit.type || currentVisit.unit_details?.type,
            super_built_up_area: currentVisit.super_built_up_area || currentVisit.unit_details?.super_built_up_area,
            customer_id: currentVisit.customer_id || currentVisit.unit_details?.customer_id,
          },
          booking_id: currentVisit.booking_id,
        },
      };

      dispatch(setCurrentVisit(currentVisitData));

      const param: any = {
        visit_id: currentVisit.visit_id,
        property_name: currentVisit.property_name,
        type: currentVisit.type || currentVisit.unit_details?.type,
        address: currentVisit.address,
      };
      navigation.navigate('CancelVisit', param);
    } else {
      // If we can't find the visit in upcoming array, try to add address to existing current_visit
      if (visit_details && upcomingVisits && upcomingVisits.length > 0) {
        // Try to find any visit with matching property name as fallback
        const matchingVisit = upcomingVisits.find(
          (visit: any) => visit.property_name === visit_details.property_name,
        );

        if (matchingVisit) {
          // Update the current visit with address information
          const updatedCurrentVisit = {
            visit_details: {
              ...visit_details,
              address: matchingVisit.address || 'Address Not Available',
              unit_details: {
                unit_number: matchingVisit.unit_number || matchingVisit.unit_details?.unit_number || 'N/A',
                type: matchingVisit.type || matchingVisit.unit_details?.type || 'N/A',
                super_built_up_area: matchingVisit.super_built_up_area || matchingVisit.unit_details?.super_built_up_area || 'N/A',
                customer_id: matchingVisit.customer_id || matchingVisit.unit_details?.customer_id || 'N/A',
              },
              booking_id: matchingVisit.booking_id || 'N/A',
            },
          };

          dispatch(setCurrentVisit(updatedCurrentVisit));
        } else {
          // Last resort: use the first upcoming visit's address structure
          const firstUpcomingVisit = upcomingVisits[0];
          if (firstUpcomingVisit && firstUpcomingVisit.address) {
            const updatedCurrentVisit = {
              visit_details: {
                ...visit_details,
                address: firstUpcomingVisit.address,
                unit_details: {
                  unit_number: firstUpcomingVisit.unit_number || firstUpcomingVisit.unit_details?.unit_number || 'N/A',
                  type: firstUpcomingVisit.type || firstUpcomingVisit.unit_details?.type || 'N/A',
                  super_built_up_area: firstUpcomingVisit.super_built_up_area || firstUpcomingVisit.unit_details?.super_built_up_area || 'N/A',
                  customer_id: firstUpcomingVisit.customer_id || firstUpcomingVisit.unit_details?.customer_id || 'N/A',
                },
                booking_id: firstUpcomingVisit.booking_id || 'N/A',
              },
            };

            dispatch(setCurrentVisit(updatedCurrentVisit));
          }
        }
      }

      const param: any = {
        visit_id: visit_details?.visit_info?.visit_id,
        property_name: visit_details?.property_name,
        type: visit_details?.unit_details?.type,
      };
      navigation.navigate('CancelVisit', param);
    }
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View>
          <View style={styles.titleRow}>
            <BaseTextBold style={styles.title}>
              {visit_details?.property_name}
            </BaseTextBold>
            <TouchableOpacity
              onPress={() => {
                const lat = visit_details?.location?.latitude;
                const lng = visit_details?.location?.longitude;
                if (lat && lng) {
                  const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
                  Linking.openURL(url);
                }
              }}>
              <Image
                source={require('../../assets/SVGImages/Map/Map.png')}
                style={{width: 90, height: 90, bottom: -20}}
              />
            </TouchableOpacity>
          </View>
          <BaseText style={styles.bookingId}>
            Booking ID: {visit_details?.booking_id}
          </BaseText>
        </View>

        {/* First Card */}
        <Card>
          <View style={styles.cardContent}>
            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>{'Unit Number'}:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.unit_number}
                </BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>{'Type'}:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.type}
                </BaseText>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.column}>
                <BaseText style={styles.label}>{'Customer ID'}:</BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.customer_id}
                </BaseText>
              </View>
              <View style={styles.column}>
                <BaseText style={styles.label}>
                  {'Super Built-up Area'}:
                </BaseText>
                <BaseText style={styles.value}>
                  {visit_details?.unit_details?.super_built_up_area}
                </BaseText>
              </View>
            </View>
          </View>
        </Card>

        {/* Visit Details Card */}
        <Card>
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
              <BaseTextBold style={styles.sectionTitle}>
                Visit Details
              </BaseTextBold>
              <View style={styles.upcomingButton}>
                <BaseTextBold style={styles.upcomingButtonBaseText}>
                  Scheduled
                </BaseTextBold>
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
                {visit_details?.visit_info?.crm_person
                  ? visit_details?.visit_info?.crm_person
                  : '-'}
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
          onPress={() => onPressCancel()}>
          <BaseTextBold style={styles.cancelButtonBaseText}>
            Cancel Visit
          </BaseTextBold>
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
                    unit_number: firstVisit.unit_number || firstVisit.unit_details?.unit_number,
                    type: firstVisit.type || firstVisit.unit_details?.type,
                    super_built_up_area: firstVisit.super_built_up_area || firstVisit.unit_details?.super_built_up_area,
                    customer_id: firstVisit.customer_id || firstVisit.unit_details?.customer_id,
                  },
                  booking_id: firstVisit.booking_id,
                },
              };

              dispatch(setCurrentVisit(currentVisitData));

              // Navigate to Reschedule with the data
              navigation.navigate('Reschedule');
              return;
            }

            // Get the current visit ID from visit_details
            const currentVisitId = visit_details?.visit_info?.visit_id;

            // Find the matching visit in upcoming array
            const currentVisit = upcomingVisits?.find(
              (visit: any) => visit.visit_id === currentVisitId,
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
                    unit_number: currentVisit.unit_number || currentVisit.unit_details?.unit_number,
                    type: currentVisit.type || currentVisit.unit_details?.type,
                    super_built_up_area: currentVisit.super_built_up_area || currentVisit.unit_details?.super_built_up_area,
                    customer_id: currentVisit.customer_id || currentVisit.unit_details?.customer_id,
                  },
                  booking_id: currentVisit.booking_id,
                },
              };

              dispatch(setCurrentVisit(currentVisitData));
              navigation.navigate('Reschedule');
            } else {
              // If we can't find the visit in upcoming array, try to add address to existing current_visit
              if (
                visit_details &&
                upcomingVisits &&
                upcomingVisits.length > 0
              ) {
                // Try to find any visit with matching property name as fallback
                const matchingVisit = upcomingVisits.find(
                  (visit: any) =>
                    visit.property_name === visit_details.property_name,
                );

                if (matchingVisit) {
                  // Update the current visit with address information
                  const updatedCurrentVisit = {
                    visit_details: {
                      ...visit_details,
                      address: matchingVisit.address || 'Address Not Available',
                      unit_details: {
                        unit_number: matchingVisit.unit_number || matchingVisit.unit_details?.unit_number || 'N/A',
                        type: matchingVisit.type || matchingVisit.unit_details?.type || 'N/A',
                        super_built_up_area: matchingVisit.super_built_up_area || matchingVisit.unit_details?.super_built_up_area || 'N/A',
                        customer_id: matchingVisit.customer_id || matchingVisit.unit_details?.customer_id || 'N/A',
                      },
                      booking_id: matchingVisit.booking_id || 'N/A',
                    },
                  };

                  dispatch(setCurrentVisit(updatedCurrentVisit));
                } else {
                  // Last resort: use the first upcoming visit's address structure
                  const firstUpcomingVisit = upcomingVisits[0];
                  if (firstUpcomingVisit && firstUpcomingVisit.address) {
                    const updatedCurrentVisit = {
                      visit_details: {
                        ...visit_details,
                        address: firstUpcomingVisit.address,
                        unit_details: {
                          unit_number: firstUpcomingVisit.unit_number || firstUpcomingVisit.unit_details?.unit_number || 'N/A',
                          type: firstUpcomingVisit.type || firstUpcomingVisit.unit_details?.type || 'N/A',
                          super_built_up_area: firstUpcomingVisit.super_built_up_area || firstUpcomingVisit.unit_details?.super_built_up_area || 'N/A',
                          customer_id: firstUpcomingVisit.customer_id || firstUpcomingVisit.unit_details?.customer_id || 'N/A',
                        },
                        booking_id: firstUpcomingVisit.booking_id || 'N/A',
                      },
                    };

                    dispatch(setCurrentVisit(updatedCurrentVisit));
                  }
                }
              }

              navigation.navigate('Reschedule');
            }
          }}>
          <BaseTextBold style={styles.rescheduleButtonBaseText}>
            Reschedule
          </BaseTextBold>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UpcomingDetails;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
    },
    scrollContainer: {
      padding: 16,
      marginTop: -5,
      paddingBottom: 120,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
      marginRight: 1,
      marginTop: Platform.OS === 'ios' ? 10 : 25,
    },
    title: {
      fontSize: RFValue(18),
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    bookingId: {
      fontSize: RFValue(12),
      marginBottom: 35,
      color: colors.text1,
      marginTop: -30,
    },
    cardContent: {
      padding: 8,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    column: {
      width: '48%',
    },
    label: {
      fontSize: RFValue(12),
      fontWeight: '500',
      color: colors.text,
      marginTop: 6,
    },
    value: {
      fontSize: RFValue(12),
      fontWeight: '600',
      color: colors.text2,
      marginTop: 6,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: RFValue(14),
      color: colors.text,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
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
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    fixedButtonContainer: {
      position: 'absolute',
      bottom: 1,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
      backgroundColor: colors.background,
      padding: 16,
      borderTopWidth: 0.5,
      borderColor: '#ccc',
      elevation: 10,
    },
    rescheduleButton: {
      flex: 1,
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: 10,
      borderRadius: 50,
      alignItems: 'center',
    },
    rescheduleButtonBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    cancelButton: {
      flex: 1,
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: 10,
      borderRadius: 50,
      alignItems: 'center',
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderWidth: 1,
    },
    cancelButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(14),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    centerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 12,
    },
    fixedInnerCard: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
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
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'bold',
    },
    labelText: {
      fontSize: RFValue(12),
      color: colors.text,
    },
  });
