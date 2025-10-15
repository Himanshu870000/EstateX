import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import SmartImage from '../Common/SmartImage';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import EmptyList from '../../ReusableComponents/EmptyList';
import { ThemeContext } from '../../theme/ThemeProvider';

type Event = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  location: string;
  banner_image: string;
  start_time: string;
  end_time: string;
};

interface UpcomingEventsProps {
  eventList: Event[];
  onPressRegister: (id: string) => void;
  registerEventLoading?: boolean;
  registerEventError?: string | null;
  registerEventSuccess?: any | null;
  onRefresh?: () => void;
  refreshing?: boolean;
}

const UpcomingEvents: React.FC<UpcomingEventsProps> = ({
  eventList,
  onPressRegister,
  registerEventLoading,
  registerEventError,
  registerEventSuccess,
  onRefresh,
  refreshing = false,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  useEffect(() => {
    if (registerEventSuccess) {
      setModalVisible(true);
    }
  }, [registerEventSuccess]);


  // Add date/time formatting helpers
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };
  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const hours = Number(h);
    const minutes = Number(m);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={eventList || []}
        showsVerticalScrollIndicator={false}
        style={{flex: 1, marginBottom: 50}}
        contentContainerStyle={{flexGrow: 1, paddingBottom: 50}}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[GlobalStyles.colors.Dark_Blue]}
            tintColor={GlobalStyles.colors.Dark_Blue}
          />
        }
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <Card style={styles.card}>
            <View style={{flexDirection: 'row', alignItems: 'flex-start'}}>
              {item.banner_image ? (
                <SmartImage
                  source={item.banner_image}
                  style={styles.eventImage}
                  showLoader={true}
                  useDataUrl={false}
                  onLoad={() => {
                    // console.log('Event image loaded successfully:', item.title)
                  }}
                  onError={(error) => console.error('Event image failed to load:', item.title, error)}
                />
              ) : (
                <Imagepath.EVENT_IMAGE_SVG />
              )}
              <View style={{flex: 1, marginLeft: 12}}>
                <BaseTextBold
                  style={styles.title}
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  {item.title}
                </BaseTextBold>
                <BaseText style={styles.description}>
                  {item.description}
                </BaseText>
              </View>
            </View>
            <View style={styles.dateBox}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 8,
                }}>
                {colors.currentTheme=='light' ? <Imagepath.CALENDAR_SVg />: <Imagepath.Calendar_D />}
                <BaseText style={styles.date}>
                  {formatDate(item.startDate)} {formatTime(item.start_time)} –{' '}
                  {formatTime(item.end_time)}
                </BaseText>
              </View>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                {colors.currentTheme=='light' ?<Imagepath.LOCATION_EVENT_SVG />: <Imagepath.LocationEvent_D/>}
                <BaseText style={styles.location}>{item.location}</BaseText>
              </View>
            </View>
            <TouchableOpacity
              style={styles.button}
              onPress={() => onPressRegister(item.id)}
              disabled={registerEventLoading}>
              {registerEventLoading ? (
                <ActivityIndicator color= {GlobalStyles.colors.White}/>
              ) : (
                <BaseTextBold style={styles.buttonBaseText}>
                  Register Now
                </BaseTextBold>
              )}
            </TouchableOpacity>
            {registerEventError && (
              <BaseText style={{color: GlobalStyles.colors.Primary_Red, textAlign: 'center'}}>
                {registerEventError}
              </BaseText>
            )}
          </Card>
        )}
        ListEmptyComponent={<EmptyList
                title="No Upcoming Events"
                description="Stay tuned! New project events, walkthroughs, and meetups will be listed here."
                SvgIcon={Imagepath.NoEvent}
              />}
      />

      <GlassmorphismEffect
        showModal={modalVisible}
        modalHandler={() => setModalVisible(false)}>
        <SmartImage
          source={Imagepath.EVENT_CALENDAR_GIF}
          style={{width: 80, height: 80, alignSelf: 'center', marginBottom: 20}}
          showLoader={true}
          useDataUrl={false}
          onLoad={() => {
            // console.log('Modal GIF loaded successfully')
          }}
          onError={(error) => console.error('Modal GIF failed to load:', error)}
        />
        <BaseTextBold style={styles.modalTitle}>
          Registration Complete
        </BaseTextBold>
        <BaseText style={styles.modalBaseText}>
          Congratulations! You are registered for the event. Please find the
          event details on your registered email ID.
        </BaseText>
        <TouchableOpacity
          style={styles.modalButton}
          onPress={() => setModalVisible(false)}>
          <BaseTextBold style={styles.modalButtonBaseText}>Close</BaseTextBold>
        </TouchableOpacity>
      </GlassmorphismEffect>
    </View>
  );
};

export default UpcomingEvents;

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.Light_Grey,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  eventImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  title: {
    fontSize: RFValue(16),
    color: colors.secondary,
    fontWeight: 'bold',
    marginBottom: Platform.OS === 'ios' ? 10 : 0,
  },
  description: {
    fontSize: RFValue(12),
    color: colors.text3,
    marginBottom: 4,
    
  },
  dateBox: {
    borderRadius: 10,
    padding: 10,
    marginTop: 16,
    marginBottom: 12,
  },
  date: {
    fontSize: RFValue(13),
    color: colors.text1,
    marginLeft: 8,
  },
  location: {
    fontSize: RFValue(13),
    color: colors.text1,
    marginLeft: 8,
    marginTop: Platform.OS === 'ios' ? 10 : 0,
  },
  button: {
    backgroundColor: colors.Sky_Blue,
    height: 40,
    borderRadius: 90,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 18,
  },
  buttonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(15),
    fontWeight: 'bold',
  },
  modalTitle: {
    fontSize: RFValue(18),
    marginBottom: 10,
    color: GlobalStyles.colors.Secondary_Blue,
  },
  modalBaseText: {
    fontSize: RFValue(13),
    marginBottom: 20,
    color: GlobalStyles.colors.Dark_Grey,
    textAlign: 'center',
    paddingHorizontal: 25,
  },
  modalButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 10,
    paddingHorizontal: 100,
    borderRadius: 50,
    alignSelf: 'center',
  },
  modalButtonBaseText: {
    color: GlobalStyles.colors.White,
  },
});
