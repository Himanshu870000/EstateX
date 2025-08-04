import React, { useState, useEffect } from "react";
import { JSX } from "react";
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  Linking,
} from "react-native";
import Imagepath from "../Utils/imagepath";
import Card from "../ReusableComponents/Card";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import BackButton from "../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BaseText from "../components/Common/BaseText";
import BaseTextBold from "../components/Common/BaseTextBold";
import SmartImage from "../components/Common/SmartImage";
import { useSelector } from 'react-redux';
import { useAppDispatch } from './SplashScreen';
import { getBankPartners } from '../redux/Slices/authSlice/thunk';
import { useFocusEffect } from '@react-navigation/native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import { RFValue } from "react-native-responsive-fontsize";

type Bank = {
  bank_type: string;
  bank_rep_phone_number: string;
  bank_rep_name: string;
  bank_name: string;
  bank_image_url: string;
};


const BankScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const dispatch = useAppDispatch();
  const bankDetails = useSelector((state: any) => state.user.bankPartners);
  const loading = useSelector((state: any) => state.user.bankPartnersLoading);
  const error = useSelector((state: any) => state.user.bankPartnersError);
  const [selectedBank, setSelectedBank] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      dispatch(getBankPartners());
    }, [dispatch])
  );

  const handleCardPress = (bank: Bank) => {
    setSelectedBank(bank);
    setModalVisible(true);
  };

  // Shimmer loader for bank cards
  const renderShimmer = () => (
    <View>
      <View style={styles.row}>
        {[1, 2].map((_, idx) => (
          <Card key={idx} style={styles.card as ViewStyle}>
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={{ width: 48, height: 48, borderRadius: 8, marginBottom: 8 }}
              shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
            />
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={{ width: 80, height: 16, borderRadius: 4, marginTop: 8 }}
              shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
            />
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={{ width: 60, height: 12, borderRadius: 4, marginTop: 4 }}
              shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
            />
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={{ width: 70, height: 14, borderRadius: 4, marginTop: 8 }}
              shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
            />
          </Card>
        ))}
      </View>
      <View style={styles.centeredRow}>
        <Card style={styles.card as ViewStyle}>
          <ShimmerPlaceholder
            LinearGradient={LinearGradient}
            style={{ width: 48, height: 48, borderRadius: 8, marginBottom: 8 }}
            shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
          />
          <ShimmerPlaceholder
            LinearGradient={LinearGradient}
            style={{ width: 80, height: 16, borderRadius: 4, marginTop: 8 }}
            shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
          />
          <ShimmerPlaceholder
            LinearGradient={LinearGradient}
            style={{ width: 60, height: 12, borderRadius: 4, marginTop: 4 }}
            shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
          />
          <ShimmerPlaceholder
            LinearGradient={LinearGradient}
            style={{ width: 70, height: 14, borderRadius: 4, marginTop: 8 }}
            shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
          />
        </Card>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.title}>Banking Partners</BaseTextBold>

      {loading ? (
        renderShimmer()
      ) : error ? (
        <BaseText style={{ color: 'red' }}>{error}</BaseText>
      ) : (
        bankDetails && bankDetails.length === 0 ? (
          <View style={styles.noDataContainer}>
            <Imagepath.BANK_NO_DATA width={100} height={100} style={{ alignSelf: 'center', marginBottom: 16 }} />
            <BaseTextBold style={styles.noDataTitle}>No Banking Partners Available</BaseTextBold>
            <BaseText style={styles.noDataSubtitle}>
              We’ll display partner banks once financing options are available for your project.
            </BaseText>
          </View>
        ) : (
          <>
            <View style={styles.row}>
              {bankDetails && bankDetails.slice(0, 2).map((bank: any, idx: number) => (
                <Card key={bank.bank_name + idx} style={styles.card as ViewStyle}>
                  <SmartImage
                    source={bank.bank_image_url}
                    style={{ width: 48, height: 48, borderRadius: 8, marginBottom: 8 }}
                    resizeMode="contain"
                    showLoader={true}
                    useDataUrl={false}
                    onLoad={() => console.log('Bank image loaded successfully:', bank.bank_name)}
                    onError={(error) => console.error('Bank image failed to load:', bank.bank_name, error)}
                  />
                  <BaseTextBold style={styles.bankName}>{bank.bank_name}</BaseTextBold>
                  <BaseText style={styles.region}>{bank.bank_type}</BaseText>
                  <TouchableOpacity onPress={() => handleCardPress(bank)}>
                    <BaseTextBold style={styles.link}>View Details</BaseTextBold>
                  </TouchableOpacity>
                </Card>
              ))}
            </View>

            <View style={styles.centeredRow}>
              {bankDetails && bankDetails[2] && (
                <Card style={styles.card as ViewStyle}>
                  <SmartImage
                    source={bankDetails[2].bank_image_url}
                    style={{ width: 48, height: 48, borderRadius: 8, marginBottom: 8 }}
                    resizeMode="contain"
                    showLoader={true}
                    useDataUrl={false}
                    onLoad={() => console.log('Bank image loaded successfully:', bankDetails[2].bank_name)}
                    onError={(error) => console.error('Bank image failed to load:', bankDetails[2].bank_name, error)}
                  />
                  <BaseTextBold style={styles.bankName}>{bankDetails[2].bank_name}</BaseTextBold>
                  <BaseText style={styles.region}>{bankDetails[2].bank_type}</BaseText>
                  <TouchableOpacity onPress={() => handleCardPress(bankDetails[2])}>
                    <BaseTextBold style={styles.link}>View Details</BaseTextBold>
                  </TouchableOpacity>
                </Card>
              )}
            </View>
          </>
        )
      )}

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Imagepath.CLOSE_ICON_SVG width={20} height={20} />
            </TouchableOpacity>

            {selectedBank && (
              <View style={styles.modalContent}>
                <View style={styles.bankHeaderColumn}>
                  <View style={styles.bankHeaderRow}>
                    <SmartImage
                      source={selectedBank.bank_image_url}
                      style={{ width: 40, height: 40, borderRadius: 8, marginRight: 8 }}
                      resizeMode="contain"
                      showLoader={true}
                      useDataUrl={false}
                      onLoad={() => console.log('Modal bank image loaded successfully:', selectedBank.bank_name)}
                      onError={(error) => console.error('Modal bank image failed to load:', selectedBank.bank_name, error)}
                    />
                    <BaseTextBold style={styles.modalTitle}>{selectedBank.bank_name}</BaseTextBold>
                  </View>
                  <BaseText style={styles.modalRegion}>{selectedBank.bank_type}</BaseText>
                </View>

                <BaseText style={styles.detailsBaseText}>
                  Bank Representative: {selectedBank.bank_rep_name}
                </BaseText>
                <View style={styles.contactRow}>
                  <BaseText style={styles.detailsBaseText}>
                    Contact: {selectedBank.bank_rep_phone_number}
                  </BaseText>
                  <TouchableOpacity onPress={() => {
                    if (selectedBank.bank_rep_phone_number) {
                      Linking.openURL(`tel:${selectedBank.bank_rep_phone_number}`);
                    }
                  }}>
                    <Imagepath.CALL_ICON_SVG width={20} height={20} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default BankScreen;

interface Styles {
  container: ViewStyle;
  title: TextStyle;
  row: ViewStyle;
  centeredRow: ViewStyle;
  card: ViewStyle;
  bankName: TextStyle;
  region: TextStyle;
  link: TextStyle;
  modalBackground: ViewStyle;
  modalCard: ViewStyle;
  closeButton: ViewStyle;
  modalContent: ViewStyle;
  modalTitle: TextStyle;
  modalRegion: TextStyle;
  detailsBaseText: TextStyle;
  contactRow: ViewStyle;
  bankHeaderRow: ViewStyle;
  bankHeaderColumn: ViewStyle;
  noDataContainer: ViewStyle;
  noDataTitle: TextStyle;
  noDataSubtitle: TextStyle;
}

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  title: {
    fontSize: RFValue(16),
    marginBottom: 30,
    marginTop: 60,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  centeredRow: {
    flexDirection: "row",
  },
  card: {
    flex: 1,
    maxWidth: "48%",
    marginHorizontal: 4,
    alignItems: "center",
    padding: 16,
  },
  bankName: {
    fontSize: RFValue(14),
    marginTop: 8,
    textAlign: "center",
  },
  region: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.Dark_Grey,
    textAlign: "left",
  },
  link: {
    color: GlobalStyles.colors.Primary_Blue,
    marginTop: 8,
    textAlign: "center",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    backgroundColor: GlobalStyles.colors.White,
    padding: 20,
    borderRadius: 12,
    width: "85%",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 4,
    zIndex: 1,
  },
  modalContent: {
    alignItems: "flex-start",
    gap: 8,
  },
  modalTitle: {
    
    fontSize: RFValue(14),
    marginLeft: 8,
    marginBottom:28
  },
  modalRegion: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.Dark_Grey,
    marginLeft: 55,
    bottom:20
  },
  detailsBaseText: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.Dark_Grey,
    textAlign: "left",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  bankHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bankHeaderColumn: {
    alignItems: "flex-start",
    marginBottom: 6,
  },
  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    marginHorizontal: 16,
    padding: 24,
  },
  noDataTitle: {
    fontSize: RFValue(18),
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  noDataSubtitle: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    textAlign: 'center',
    marginHorizontal: 8,
  },
});
