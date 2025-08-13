import React, { useContext } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import BackButton from '../ReusableComponents/BackButton';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import EmptyList from '../ReusableComponents/EmptyList';
import { ThemeContext } from '../theme/ThemeProvider';

const notifications = [
  {
    id: '1',
    section: 'Today',
    title: 'New Property Just Listed!',
    message: 'A 3BHK villa in Whitefield just hit the market—₹1.2 Cr · 2,100 sq.ft. · Garden facing.',
    time: 'Today, 10:00 AM',
  },
  {
    id: '2',
    section: 'Yesterday',
    title: 'New Property Just Listed!',
    message: 'A 3BHK villa in Whitefield just hit the market—₹1.2 Cr · 2,100 sq.ft. · Garden facing.',
    time: '13 Apr, 2025, 10:00 PM',
  },
];

const Notifications = () => {

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { colors } = useContext(ThemeContext);
    const styles = style(colors);

  const groupedData = notifications.reduce((acc, item) => {
    acc[item.section] = acc[item.section] || [];
    acc[item.section].push(item);
    return acc;
  }, {});


  return (
    <View style={{flex:1}}>
        <BackButton onPress={() => navigation.goBack()} />
     <ScrollView style={styles.container}>
      <BaseTextBold style={styles.header}>Notifications</BaseTextBold>

      {/* Sections */}
      {notifications.length>0 ? 
      Object.entries(groupedData).map(([section, items]) => (
        <View key={section} style={{ marginTop: 16 }}>
          <BaseText style={styles.sectionTitle}>{section}</BaseText>
          {items.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.iconCircle}>
              <Imagepath.NOTIFICATION_ICON_SVG/>
              </View>
              <View style={{ flex: 1 }}>
                <BaseTextBold style={styles.title}>{item.title}</BaseTextBold>
                <BaseText style={styles.message} numberOfLines={2}>
                  {item.message}
                </BaseText>
                <BaseText style={styles.time}>{item.time}</BaseText>
              </View>
            </View>
          ))}
        </View>
      ))
    :
    <EmptyList
          title="No Notifications Yet"
          description="There are no new notifications right now. We’ll keep you posted."
          SvgIcon={Imagepath.Notification_E}
        />
    }
    </ScrollView>
    </View>
  );
};

export default Notifications;

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:colors.background,
    padding: 16,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backBaseText: {
    fontSize: RFValue(14),
    marginLeft: 4,
  },
  header: {
    fontSize: RFValue(18),
    marginTop:60,
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  sectionTitle: {
    fontSize: RFValue(13),
    color:colors.text3,
    marginBottom: 8,
    marginTop: 6,
    paddingLeft: 4,
  },
  card: {
    backgroundColor: colors.bgcard,
    borderRadius: 12,
    flexDirection: 'row',
    padding: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.04,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 4,
  },
  title: {
    fontSize: RFValue(13),
    fontWeight: '600',
    color:colors.text1
  },
  message: {
    fontSize: RFValue(11),
    color:colors.text4,
    marginTop: 4,
  },
  time: {
    fontSize: RFValue(10),
    color:colors.text3,
    marginTop: 6,
  },
});
