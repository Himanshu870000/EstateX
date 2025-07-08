import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import BaseTextBold from "../Common/BaseTextBold";
import BaseText from "../Common/BaseText";

// Type based on your API response
export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
};

const UpcomingCard: React.FC<{ data: VisitData[]}> = ({ data, onPressUpcoming }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formatTime = (time: string) => {
    const date = new Date(`1970-01-01T${time}`);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      weekday: "long",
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
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Imagepath.LOCATION_SVG />
                <BaseTextBold style={styles.title}>{ele.property_name}</BaseTextBold>
                <View style={{ marginLeft: 70 }}>
                  <Imagepath.RIGHT_ARROW_SVG />
                </View>
              </View>

              <BaseTextBold style={styles.subtitle}>{ele.address || "No address provided"}</BaseTextBold>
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
                  Scheduled
                </BaseTextBold>
              </View>
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default UpcomingCard;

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
    color: '#333',
  },
  normalBaseText: {
    fontWeight: 'normal',
  },
  upcomingButton: {
    backgroundColor: GlobalStyles.colors.Dark_Orange,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  upcomingButtonBaseText: {
    color: 'white',
    fontSize: 14,
  },
});
