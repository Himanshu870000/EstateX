import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import EmptyList from '../../ReusableComponents/EmptyList';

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
  onPressUpcoming: any;
  refreshing: boolean;
  onRefresh: () => void;
};

const CancelledCard: React.FC<Props> = ({
  data,
  onPressUpcoming,
  refreshing,
  onRefresh,
}) => {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList, 'CancelledDetails'>
    >();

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

  const renderItem = ({item}: {item: CancelledVisit}) => (
    <TouchableOpacity
      onPress={() => onPressUpcoming({visit: item})}
      activeOpacity={0.85}>
      <Card>
        <View style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Imagepath.LOCATION_SVG />
            <View>
              <BaseTextBold style={styles.title}>
                {item.property_name}
              </BaseTextBold>
              <BaseTextBold style={styles.subtitle}>
                {item.address || 'No address provided'}
              </BaseTextBold>
            </View>
            <View style={{position: 'absolute', right: 20}}>
              <Imagepath.RIGHT_ARROW_SVG />
            </View>
          </View>
          <BaseTextBold style={styles.BaseText}>
            Visit Date:{' '}
            <BaseText style={styles.normalText}>
              {formatDate(item.visit_date)}
            </BaseText>
          </BaseTextBold>
          <BaseTextBold style={styles.BaseText}>
            Visit Time:{' '}
            <BaseText style={styles.normalText}>
              {formatTime(item.visit_time)}
            </BaseText>
          </BaseTextBold>
          <BaseTextBold style={styles.BaseText}>
            Cancelled On:{' '}
            <BaseText style={styles.normalText}>
              {item.cancelled_on ? formatDate(item.cancelled_on) : '-'}
            </BaseText>
          </BaseTextBold>
          <BaseTextBold style={styles.BaseText}>
            Remarks: {item.remarks || '-'}
          </BaseTextBold>

          <View style={styles.cancelledButton}>
            <BaseTextBold style={styles.cancelledButtonBaseText}>
              Cancelled
            </BaseTextBold>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={data|| []}
      renderItem={renderItem}
      keyExtractor={(_, index) => index.toString()}
      ListEmptyComponent={
        <EmptyList
          title="No Cancelled Visits"
          description="If a scheduled visit gets cancelled, it will be shown here for your reference."
          SvgIcon={Imagepath.CancelVisit}
        />
      }
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      contentContainerStyle={{
        paddingBottom: 20,
        flexGrow: data.length === 0 ? 1 : 0,
      }}
    />
  );
};

export default CancelledCard;

const styles = StyleSheet.create({
  cardContent: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  title: {
    fontSize: RFValue(12),
    marginBottom: 4,
    marginLeft: 8,
    flex: 1,
  },
  subtitle: {
    fontSize: RFValue(11),
    color: GlobalStyles.colors.Cement_Gray,
    marginLeft: 8,
    marginTop: -8,
  },
  BaseText: {
    fontSize: RFValue(12),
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
