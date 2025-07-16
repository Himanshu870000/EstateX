import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";

export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
  completed_date?: string; // new
};

const CompletedCard: React.FC<{ data: VisitData[],onPressUpcoming:any, onPressFeedback:any }> = ({ data , onPressUpcoming, onPressFeedback }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formatTime = (time: string) => {
    const date = new Date(`1970-01-01T${time}`);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
          onPress={() => onPressUpcoming({ visit: ele })}
        >
          <Card>
            <View style={styles.cardContent}>
              {/* Header Section */}
              <View style={styles.headerRow}>
                <Imagepath.LOCATION_SVG />
                <View style={{marginLeft:10}}>
                  <BaseTextBold style={styles.title}>{ele.property_name}</BaseTextBold>
                <BaseTextBold style={styles.subtitle}>{ele.address || "No address provided"}</BaseTextBold>
                </View>
                <View style={{position:'absolute',right:20}}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>

              {/* Visit Date */}
              <BaseTextBold style={styles.text}>
                Visit Date:{' '}
                <BaseText style={styles.normalText}>
                  {formatDate(ele.visit_date)}
                </BaseText>
              </BaseTextBold>

              {/* Visit Time */}
              <BaseTextBold style={styles.text}>
                Visit Time:{' '}
                <BaseText style={styles.normalText}>
                  {formatTime(ele.visit_time)}
                </BaseText>
              </BaseTextBold>

              {/* Completed Date */}
              <BaseTextBold style={styles.text}>
                Completed Date:{' '}
                <BaseText style={styles.normalText}>
                  {formatDate(ele.completed_date || ele.visit_date)}
                </BaseText>
              </BaseTextBold>

              {/* CRM */}
              <BaseTextBold style={styles.text}>
                CRM/Handover Person:{' '}
                <BaseText style={styles.normalText}>
                  {ele.crm_person}
                </BaseText>
              </BaseTextBold>

              {/* Completed Pill */}
              <View style={styles.completedButton}>
                <BaseTextBold style={styles.completedButtonText}>
                  Completed
                </BaseTextBold>
              </View>

              {/* Feedback Button */}
              <TouchableOpacity
                onPress={()=>onPressFeedback({ visit: ele })}
                style={styles.feedbackButton}
              >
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
    gap: 2,
  
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  titleAddressWrapper: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    fontSize: RFValue(16),
  },
  subtitle: {
    fontSize: RFValue(13),
    color: GlobalStyles.colors.Cement_Gray,
  },
  text: {
    fontSize: RFValue(14),
  },
  normalText: {
    fontWeight: 'normal',
  },
  completedButton: {
    backgroundColor: GlobalStyles.colors.Primary_Green,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignSelf: "flex-start",
    marginTop: 12,
  },
  completedButtonText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
    paddingVertical:3
  },
  feedbackButton: {
    marginTop: 12,
    paddingVertical: 5,
    paddingHorizontal: 30,
    width:'100%',
    alignItems:'center',
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 50,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Blue,
  },
  feedbackButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(14),
  },
});
 