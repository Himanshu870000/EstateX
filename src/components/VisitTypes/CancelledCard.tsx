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
import { RFValue } from "react-native-responsive-fontsize";

// Data type for each visit
export type CancelledVisit = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
  cancelled_on?: string;
  remarks?: string;
};

type Props = {
  data: CancelledVisit[];
  onPressUpcoming:any ;
};

const CancelledCard: React.FC<Props> = ({data, onPressUpcoming}) => {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList, 'CancelledDetails'>
    >();

    console.log(data);
    

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      weekday: 'long',
    });
  };

  const formatTime = (timeStr: string) => {
    const date = new Date(`1970-01-01T${timeStr}`);
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  };

  return (
    <View>
      {data.map((ele, index) => (
        <TouchableOpacity
          key={index}
          // onPress={() => navigation.navigate('CancelledDetails', {visit: ele})}
          onPress={() => onPressUpcoming({ visit: ele })}
          activeOpacity={0.85}>
          <Card>
            <View style={styles.cardContent}>
              <View style={styles.headerRow}>
                <Imagepath.LOCATION_SVG />
                <View>
                  <BaseTextBold style={styles.title}>{ele.property_name}</BaseTextBold>
                <BaseTextBold style={styles.subtitle}>{ele.address || "No address provided"}</BaseTextBold>
                </View>
                <View style={{position:'absolute',right:20}}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>
              <BaseTextBold style={styles.BaseText}>
                Visit Date:{' '}
                <BaseText style={{fontWeight: 'normal'}}>
                  {formatDate(ele.visit_date)}
                </BaseText>
              </BaseTextBold>
              <BaseTextBold style={styles.BaseText}>
                Visit Time:{' '}
                <BaseText style={{fontWeight: 'normal'}}>
                  {formatTime(ele.visit_time)}
                </BaseText>
              </BaseTextBold>
              <BaseTextBold style={styles.BaseText}>
                Cancelled On:{' '}
                <BaseText style={{fontWeight: 'normal'}}>
                  {ele.cancelled_on ? formatDate(ele.cancelled_on) : "-"}
                </BaseText>
              </BaseTextBold>
              <BaseTextBold style={styles.BaseText}>
                Remarks: {ele.remarks || "-"}
              </BaseTextBold>

              <View style={styles.cancelledButton}>
                <BaseTextBold style={styles.cancelledButtonBaseText}>
                  Cancelled
                </BaseTextBold>
              </View>
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default CancelledCard;
const styles = StyleSheet.create({
  cardContent: {
    gap: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  title: {
    fontSize: RFValue(14),
    marginBottom: 4,
    marginLeft: 8,
    flex: 1,
  },
  subtitle: {
     fontSize: RFValue(13),
    color: GlobalStyles.colors.Cement_Gray,
    marginLeft: 8,
    marginTop:-8
  },
  BaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    fontWeight: 'bold',
  },
  normalText: {
    fontWeight: 'normal',
  },
  cancelledButton: {
    marginTop: 12,
    backgroundColor: GlobalStyles.colors.Primary_Red,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: 'flex-start',
  },
  cancelledButtonBaseText: {
    color: GlobalStyles.colors.White,
  },
});
