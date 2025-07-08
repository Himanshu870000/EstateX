import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';

// Data type from API
export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
};

const CompletedCard: React.FC<{data: VisitData[]}> = ({data}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formatTime = (time: string) => {
    const date = new Date(`1970-01-01T${time}`);
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      weekday: 'long',
    });
  };

  return (
    <View>
      {data.map((ele, index) => (
        <TouchableOpacity
          key={index}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('CompletedDetails', {visit: ele})}>
          <Card>
            <View style={styles.cardContent}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Imagepath.LOCATION_SVG />
                <BaseTextBold style={styles.title}>{ele.property_name}</BaseTextBold>
                <View style={{marginLeft: 70}}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>
              <BaseTextBold style={styles.subtitle}>{ele.address}</BaseTextBold>
              <BaseTextBold style={styles.BaseText}>
                Visit Date:{' '}
                <BaseText style={styles.normalBaseText}>
                  {formatDate(ele.visit_date)}
                </BaseText>
              </BaseTextBold>
              <BaseTextBold style={styles.BaseText}>
                Visit Time:{' '}
                <BaseText style={styles.normalBaseText}>
                  {formatTime(ele.visit_time)}
                </BaseText>
              </BaseTextBold>
              <BaseTextBold style={styles.BaseText}>
                CRM/Handover Person:{' '}
                <BaseText style={styles.normalBaseText}>
                  {ele.crm_person}
                </BaseText>
              </BaseTextBold>

              <View style={styles.upcomingButton}>
                <BaseTextBold style={styles.upcomingButtonBaseText}>
                  Completed
                </BaseTextBold>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('Feedback')}
                style={styles.feedbackButton}>
                <BaseTextBold style={styles.feedbackButtonBaseText}>
                  Give Feedback
                </BaseTextBold>
              </TouchableOpacity>
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default CompletedCard;
const styles = StyleSheet.create({
  cardContent: {
    gap: 6,
  },
  title: {
     fontSize: 16,
    marginBottom: 4,
    marginLeft: 15,
  },
  subtitle: {
    fontSize: 13,
    color: GlobalStyles.colors.Cement_Gray,
    marginBottom: 12,
    marginLeft: 55,
    marginTop: -20,
  },
  BaseText: {
    fontSize: 14,
  },
  normalBaseText: {
    fontWeight: 'normal',
  },
  completedButton: {
    backgroundColor: GlobalStyles.colors.Primary_Green,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
    upcomingButton: {
    backgroundColor: GlobalStyles.colors.Primary_Green,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  upcomingButtonBaseText: {
    color: 'white',
    fontSize: 14,
  },
  feedbackButton: {
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 95,
    backgroundColor: '#fff',
    borderRadius: 50,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Blue,
  },

  feedbackButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: 14,
  },
});
