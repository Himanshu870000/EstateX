import React, { useState, useEffect, useContext } from "react";
import { JSX } from "react";
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  Linking,
  Platform,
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
import { ThemeContext } from "../theme/ThemeProvider";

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

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);
  useFocusEffect(
    React.useCallback(() => {
      dispatch(getBankPartners());
    }, [dispatch])
  );

  const handleCardPress = (bank: Bank) => {
    setSelectedBank(bank);
    setModalVisible(true);
  };

  // Shimmer loader for bank cards - shows 4 placeholder cards by default
  const renderShimmer = () => {
    const shimmerRows = 2; // Show 2 rows of shimmer
    return (
      <View>
        {Array.from({ length: shimmerRows }, (_, rowIndex) => (
          <View key={`shimmer-row-${rowIndex}`} style={styles.row}>
            {[0, 1].map((colIndex) => (
              <Card key={`shimmer-${rowIndex}-${colIndex}`} style={styles.card as ViewStyle}>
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
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <BaseTextBold style={styles.title}>Banking Partners</BaseTextBold>

      {loading ? (
        renderShimmer()
      ) : error ? (
        <BaseText style={{ color: 'red' }}>{error}</BaseText>
      ) : (
        !bankDetails || bankDetails.length === 0 ? (
          <View style={styles.noDataContainer}>
            <Imagepath.BANK_NO_DATA width={100} height={100} style={{ alignSelf: 'center', marginBottom: 16 }} />
            <BaseTextBold style={styles.noDataTitle}>No Banking Partners Available</BaseTextBold>
            <BaseText style={styles.noDataSubtitle}>
              We’ll display partner banks once financing options are available for your project.
            </BaseText>
          </View>
        ) : (
          <>
            {/* Dynamic grid - creates rows of 2 banks each */}
            {bankDetails && Array.from({ length: Math.ceil(bankDetails.length / 2) }, (_, rowIndex) => (
              <View key={`row-${rowIndex}`} style={styles.row}>
                {/* First bank in this row */}
                <Card style={styles.card as ViewStyle}>
                  <SmartImage
                    source={bankDetails[rowIndex * 2].bank_image_url}
                    style={{ width: 48, height: 48, borderRadius: 8, marginBottom: 4 }}
                    resizeMode="contain"
                    showLoader={true}
                    useDataUrl={false}
                    onLoad={() => {
                      // console.log('Bank image loaded successfully:', bankDetails[rowIndex * 2].bank_name)
                    }}
                    onError={(error) => console.error('Bank image failed to load:', bankDetails[rowIndex * 2].bank_name, error)}
                  />
                  <BaseTextBold style={styles.bankName}>{bankDetails[rowIndex * 2].bank_name}</BaseTextBold>
                  <BaseText style={styles.region}>{bankDetails[rowIndex * 2].bank_type}</BaseText>
                  <TouchableOpacity onPress={() => handleCardPress(bankDetails[rowIndex * 2])}>
                    <BaseTextBold style={styles.link}>View Details</BaseTextBold>
                  </TouchableOpacity>
                </Card>

                {/* Second bank in this row (if exists) */}
                {bankDetails[rowIndex * 2 + 1] && (
                  <Card style={styles.card as ViewStyle}>
                    <SmartImage
                      source={bankDetails[rowIndex * 2 + 1].bank_image_url}
                      style={{ width: 48, height: 48, borderRadius: 8, marginBottom: 4 }}
                      resizeMode="contain"
                      showLoader={true}
                      useDataUrl={false}
                      onLoad={() => {
                        // console.log('Bank image loaded successfully:', bankDetails[rowIndex * 2 + 1].bank_name)
                      }}
                      onError={(error) => console.error('Bank image failed to load:', bankDetails[rowIndex * 2 + 1].bank_name, error)}
                    />
                    <BaseTextBold style={styles.bankName}>{bankDetails[rowIndex * 2 + 1].bank_name}</BaseTextBold>
                    <BaseText style={styles.region}>{bankDetails[rowIndex * 2 + 1].bank_type}</BaseText>
                    <TouchableOpacity onPress={() => handleCardPress(bankDetails[rowIndex * 2 + 1])}>
                      <BaseTextBold style={styles.link}>View Details</BaseTextBold>
                    </TouchableOpacity>
                  </Card>
                )}
              </View>
            ))}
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
              {colors.currentTheme=='light' ?
              <Imagepath.CLOSE_ICON_SVG width={20} height={20} />
              :<Imagepath.CLOSE_SVG width={20} height={20} />
            }
            </TouchableOpacity>

            {selectedBank && (
              <View style={styles.modalContent}>
                <View style={styles.bankHeaderColumn}>
                  <View style={styles.bankHeaderRow}>
                    <SmartImage
                      source={selectedBank.bank_image_url}
                      style={{ width: 40, height: 40, borderRadius: 8}}
                      resizeMode="contain"
                      showLoader={true}
                      useDataUrl={false}
                      onLoad={() => {
                        // console.log('Modal bank image loaded successfully:', selectedBank.bank_name)
                      }}
                      onError={(error) => console.error('Modal bank image failed to load:', selectedBank.bank_name, error)}
                    />
                    <View>
                    <BaseTextBold style={styles.modalTitle}>{selectedBank.bank_name}</BaseTextBold>
                    <BaseText style={styles.modalRegion}>{selectedBank.bank_type}</BaseText>
                    </View>
                  </View>
                  
                </View>

                <BaseTextBold style={styles.detailsBaseText}>
                  {'Bank Representative: '} <BaseText style={[styles.detailsBaseText,{color:colors.text3}]}>{selectedBank.bank_rep_name}</BaseText>
                </BaseTextBold>
                <View style={styles.contactRow}>
                  <BaseTextBold style={styles.detailsBaseText}>
                    {'Contact: '}
                  </BaseTextBold>
                  <TouchableOpacity style={{flexDirection:'row', marginLeft: 8}}
                     onPress={() => {
                    if (selectedBank.bank_rep_phone_number) {
                      Linking.openURL(`tel:${selectedBank.bank_rep_phone_number}`);
                    }
                  }}>
                    
                    <BaseText style={[styles.detailsBaseText,{color:colors.text5}]}>{selectedBank.bank_rep_phone_number}
                    </BaseText>
                    { colors?.currentTheme=='light' ? <Imagepath.CALL_ICON_SVG width={20} height={20} style={{marginLeft: 4}}  /> : <Imagepath.CALL_WHITE_ICON width={20} height={20} style={{marginLeft: 4}}  /> }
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

const style = (colors: any) => StyleSheet.create<Styles>({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.Light_Grey,
  },
  title: {
    fontSize: RFValue(16),
    marginBottom: 20,
    marginTop: 40,
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  centeredRow: {
    flexDirection: "row",
  },
  card: {
    flex: 1,
    maxWidth: "48%",
    marginHorizontal: 10,
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  bankName: {
    fontSize: RFValue(14),
    marginTop: 4,
    textAlign: "center",
    color: colors.text1,
  },
  region: {
    fontSize: RFValue(12),
    color: colors.text3,
    textAlign: "center",
    marginVertical: Platform.OS === 'ios' ? 10 : 0,
  },
  link: {
    color: colors.ViewTextColor,
    textAlign: "center",
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal',
    marginTop: -4,
  },
  modalBackground: {
    flex: 1,
    backgroundColor:GlobalStyles.colors.Black6,
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    backgroundColor: colors.bgcard,
    borderWidth:1,
    borderColor:colors.BorderColor,
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    marginTop: 4,
  },
  modalTitle: {
    color: colors.text1,
    fontSize: RFValue(16),
    marginLeft:'6%',
    fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
  },
  modalRegion: {
    fontSize: RFValue(12),
    color: colors.text3,
    marginLeft: 10,
    marginTop: 2,
  },
  detailsBaseText: {
    fontSize: RFValue(12),
    color: colors.text1,
    textAlign: "left",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bankHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bankHeaderColumn: {
    alignItems: "flex-start",
    marginBottom: 4,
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
