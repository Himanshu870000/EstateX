import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import EmptyList from '../../ReusableComponents/EmptyList';

export type VisitData = {
  visit_time: string;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
  completed_date?: string;
};

const CompletedCard: React.FC<{
  data: VisitData[];
  onPressUpcoming: any;
  onPressFeedback: any;
}> = ({ data, onPressUpcoming, onPressFeedback }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [refreshing, setRefreshing] = useState(false);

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

  const handleRefresh = () => {
    setRefreshing(true);
    // simulate refresh delay (replace this with API call if needed)
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const renderItem = ({ item: ele }: { item: VisitData }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPressUpcoming({ visit: ele })}
    >
      <Card>
        <View style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Imagepath.LOCATION_SVG />
            <View style={{ marginLeft: 10 }}>
              <BaseTextBold style={styles.title}>{ele.property_name}</BaseTextBold>
              <BaseTextBold style={styles.subtitle}>{ele.address || "No address provided"}</BaseTextBold>
            </View>
            <View style={{ position: 'absolute', right: 20 }}>
              <Imagepath.RIGHT_ARROW_SVG />
            </View>
          </View>

          <BaseTextBold style={styles.text}>
            Visit Date:{' '}
            <BaseText style={styles.normalText}>
              {formatDate(ele.visit_date)}
            </BaseText>
          </BaseTextBold>

          <BaseTextBold style={styles.text}>
            Visit Time:{' '}
            <BaseText style={styles.normalText}>
              {formatTime(ele.visit_time)}
            </BaseText>
          </BaseTextBold>

          <BaseTextBold style={styles.text}>
            Completed Date:{' '}
            <BaseText style={styles.normalText}>
              {formatDate(ele.completed_date || ele.visit_date)}
            </BaseText>
          </BaseTextBold>

          <BaseTextBold style={styles.text}>
            CRM/Handover Person:{' '}
            <BaseText style={styles.normalText}>
              {ele.crm_person}
            </BaseText>
          </BaseTextBold>

          <View style={styles.completedButton}>
            <BaseTextBold style={styles.completedButtonText}>
              Completed
            </BaseTextBold>
          </View>

          <TouchableOpacity
            onPress={() => onPressFeedback({ visit: ele })}
            style={styles.feedbackButton}
          >
            <BaseTextBold style={styles.feedbackButtonBaseText}>
              Give Feedback
            </BaseTextBold>
          </TouchableOpacity>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={data || []}
      renderItem={renderItem}
      keyExtractor={(_, index) => index.toString()}
      contentContainerStyle={{
        paddingBottom: 30,
        flexGrow: 1,
      }}
      ListEmptyComponent={
        <EmptyList
          title="No Completed Visits Yet"
          description="Your completed site visits will appear here once you've visited any project."
          SvgIcon={Imagepath.CompletedVisit}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[GlobalStyles.colors.Dark_Blue]}
          tintColor={GlobalStyles.colors.Dark_Blue}
        />
      }
    />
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
  title: {
    fontSize: RFValue(14),
  },
  subtitle: {
    fontSize: RFValue(11),
    color: GlobalStyles.colors.Cement_Gray,
  },
  text: {
    fontSize: RFValue(12),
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
    fontSize: RFValue(12),
    paddingVertical: 3,
  },
  feedbackButton: {
    marginTop: 12,
    paddingVertical: 5,
    paddingHorizontal: 30,
    width: '100%',
    alignItems: 'center',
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