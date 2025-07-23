import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import BaseTextBold from "../Common/BaseTextBold";
import BaseText from "../Common/BaseText";
import { RFValue } from "react-native-responsive-fontsize";
import EmptyList from "../../ReusableComponents/EmptyList";

export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
};

const UpcomingCard: React.FC<{
  data: VisitData[];
  onPressUpcoming: (arg: { visit: VisitData }) => void;
   refreshing: boolean;
  onRefresh: () => void;
}> = ({ data, onPressUpcoming,refreshing,onRefresh }) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formatTime = (time: string) => {
    const date = new Date(`1970-01-01T${time}`);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "numeric",
      year: "numeric",
      weekday: "long",
    });
  };

  const renderItem = ({ item }: { item: VisitData }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPressUpcoming({ visit: item })}
    >
      <Card>
        <View style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Imagepath.LOCATION_SVG />
            <View>
              <BaseTextBold style={styles.title}>{item.property_name}</BaseTextBold>
              <BaseTextBold style={styles.subtitle}>{item.address || "No address provided"}</BaseTextBold>
            </View>
            <View style={{ position: "absolute", right: 20 }}>
              <Imagepath.RIGHT_ARROW_SVG />
            </View>
          </View>

          <BaseTextBold style={styles.label}>
            Visit Date: <BaseText style={styles.value}>{formatDate(item.visit_date)}</BaseText>
          </BaseTextBold>

          <BaseTextBold style={styles.label}>
            Visit Time: <BaseText style={styles.value}>{formatTime(item.visit_time)}</BaseText>
          </BaseTextBold>

          <BaseTextBold style={styles.label}>
            CRM/Handover Person:{" "}
            <BaseText style={styles.value}>{item.crm_person}</BaseText>
          </BaseTextBold>

          <View style={styles.statusPill}>
            <BaseTextBold style={styles.statusText}>Scheduled</BaseTextBold>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={data || []}
      renderItem={renderItem}
      keyExtractor={(_, index) => index.toString()}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      ListEmptyComponent={
        <EmptyList
          title="No Site Visits Scheduled"
          description="Schedule a visit to explore your preferred project locations in person."
          SvgIcon={Imagepath.UpcomingVisit}
        />
      }
       refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      }
    />
  );
};

export default UpcomingCard;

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
    fontSize: RFValue(16),
    flex: 1,
    marginLeft: 8,
    color: GlobalStyles.colors.Black,
  },
  subtitle: {
    fontSize: RFValue(13),
    color: GlobalStyles.colors.Cement_Gray,
    marginLeft: 8,
    marginTop: -8,
  },
  label: {
    fontSize: RFValue(14),
  },
  value: {
    fontWeight: "normal",
  },
  statusPill: {
    backgroundColor: GlobalStyles.colors.Dark_Orange,
    paddingVertical: 5,
    paddingHorizontal: 16,
    borderRadius: 30,
    alignSelf: "flex-start",
    marginTop: 12,
  },
  statusText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(11),
    fontWeight: "600",
    lineHeight: 16,
  },
});
