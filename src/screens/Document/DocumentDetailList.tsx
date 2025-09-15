import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Modal,
  Text,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import Imagepath from '../../Utils/imagepath';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {useNavigation} from '@react-navigation/native';
import BackButton from '../../ReusableComponents/BackButton';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {WebView} from 'react-native-webview';
import { wp } from '../../Utils/Responsive';
import DocumentViewerWeb from '../../ReusableComponents/DocumentViewerWeb';
import { ThemeContext } from '../../theme/ThemeProvider';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../../screens/SplashScreen';
import { getSapDocument, getSapDocumentList } from '../../redux/Slices/authSlice/thunk';
import DocumentViewerPdf from '../../ReusableComponents/DocumentViewerPdf';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';

const TABS = ["My Documents", "Property Documents"];

const DocumentDetailList = ({ route }: any) => {
  const [activeTab, setActiveTab] = useState("My Documents");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false); // for PDF fetch
  const [loadingDocs, setLoadingDocs] = useState(true); // for docs list fetch

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const dispatch = useAppDispatch();
  const { SapDocumentList } = useSelector((state: any) => state.user);

  const documentsData = route.params;
  const propertyDocuments =
    documentsData?.item?.documents?.property_documents || [];

  // ✅ Normalize SAP docs
  const sapDocs =
    Array.isArray(SapDocumentList?.BookingDocumentListSet?.BookingDocumentList)
      ? SapDocumentList.BookingDocumentListSet.BookingDocumentList
      : SapDocumentList?.BookingDocumentListSet?.BookingDocumentList
      ? [SapDocumentList.BookingDocumentListSet.BookingDocumentList]
      : [];

  const documents =
    activeTab === "My Documents" ? [...sapDocs] : propertyDocuments;

  useEffect(() => {
    if (documentsData?.item?.SapId) {
      setLoadingDocs(true);
      dispatch(getSapDocumentList({ documentNumber: documentsData.item.SapId }))
        .finally(() => setLoadingDocs(false));
    } else {
      setLoadingDocs(false);
    }
  }, [documentsData?.item?.SapId, dispatch]);

  const handleToggle = (index: number, item: any) => {
    const DocumentNumber = item.SalesDocument;
    const DocumentType = item.DocumentType;
    const MAX_RETRIES = 3; // Limit retries to prevent infinite loop
   
    const fetchDocument = (retryCount = 0) => {
      setLoading(true);
   
      dispatch(
        getSapDocument({ documentNumber: DocumentNumber, documentType: DocumentType })
      )
        .unwrap()
        .then((res: any) => {
          setSelectedDocumentUrl(res.pdfBase64);
          setModalVisible(true);
          setLoading(false);
        })
        .catch((err: any) => {
          console.error(`Error fetching document (attempt ${retryCount + 1}):`, err);
          
          // Check if we've exceeded max retries
          if (retryCount >= MAX_RETRIES) {
            console.error(`Max retries (${MAX_RETRIES}) exceeded. Stopping retry attempts.`);
            setLoading(false);
            
            // Show error message to user
            Alert.alert('Error', `Unable to load document after ${MAX_RETRIES + 1} attempts. Please try again later.`);
            return;
          }
          
          // Check if it's a content-type error (SAP returning text instead of PDF)
          if (err.message && err.message.includes('content-type: text/plain')) {
            console.error('SAP API returned text/plain instead of PDF. This might be a server-side issue.');
            setLoading(false);
            Alert.alert('Error', 'Document is currently unavailable. The server returned an unexpected response. Please try again later.');
            return;
          }
   
          // Retry after 5 seconds (reduced from 10 seconds)
          console.log(`Retrying in 5 seconds... (attempt ${retryCount + 2}/${MAX_RETRIES + 1})`);
          setTimeout(() => {
            fetchDocument(retryCount + 1);
          }, 5000);
        });
    };
   
    fetchDocument();
  };

  // 🔑 Shimmer Renderer
  const renderShimmer = () => (
    <View>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={styles.shimmer}
          shimmerColors={[
            GlobalStyles.colors.ShimmerColor,
            GlobalStyles.colors.Half_White,
            GlobalStyles.colors.ShimmerColor,
          ]}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Fullscreen Loader for PDF fetch */}
      {loading && (
        <View
          style={{
            ...styles.loaderOverlay,
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.3)",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <ActivityIndicator size="large" color={colors.Primary_Blue} />
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={{ width: wp("100") }}
      >
        <BackButton onPress={() => navigation.goBack()} />
        <BaseTextBold style={styles.headerTitle}>
          {documentsData?.item?.project_name}
        </BaseTextBold>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => {
                setActiveTab(tab);
                setOpenIndex(null);
              }}
              style={styles.tabItem}
            >
              <BaseTextBold
                style={StyleSheet.flatten([
                  styles.tabBaseText,
                  activeTab === tab && styles.activeTabBaseText,
                ])}
              >
                {tab}
              </BaseTextBold>
              {activeTab === tab && <View style={styles.underline} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Documents List */}
        <View style={styles.list}>
          {loadingDocs ? (
            renderShimmer()
          ) : Array.isArray(documents) && documents.length > 0 ? (
            documents.map((item, index) => (
              <View key={item.id ?? index} style={styles.row}>
                <BaseText style={styles.itemBaseText} numberOfLines={2}>
                  {item.FileName}
                </BaseText>
                <TouchableOpacity
                  onPress={() => handleToggle(index, item)}
                  style={styles.iconButton}
                >
                  {colors.currentTheme === "light" ? (
                    <Imagepath.ATTACHMENT_SVG width={28} height={28} />
                  ) : (
                    <Imagepath.Eye_D width={28} height={28} />
                  )}
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <BaseText style={{ color: "#000", padding: "32%" }}>
              No documents available
            </BaseText>
          )}
        </View>
      </ScrollView>

      {/* PDF Viewer */}
      <DocumentViewerPdf
        modalVisible={modalVisible}
        selectedDocumentUrl={selectedDocumentUrl}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: RFValue(20),
    paddingHorizontal: 16,
    marginVertical: 12,
    marginTop: wp('12'),
    marginBottom: 5,
    color:colors.text1,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent:'space-between',
    borderBottomWidth: 1,
    borderBottomColor: GlobalStyles.colors.Primary_Grey,
    width:'92%',
    alignSelf:'center',
    marginTop:'5%'
  },
  tabItem: {
    // marginRight: 50,
    flex:1,
    justifyContent:'space-between'
  },
  tabBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Cement_Gray,
    textAlign:'center',
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  activeTabBaseText: {
    color: colors.text5,
  },
  underline: {
    marginTop: 6,
    height: 3,
    backgroundColor: colors.text5,
    bottom:-2,
    width: '100%',
  },
  list: {
    paddingTop: 8,
    width:wp('90'),
    alignSelf:'center'
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    backgroundColor: GlobalStyles.colors.Light_Gray,
  },
  itemBaseText: {
    fontSize: RFValue(15),
    color: colors.text1,
    flex: 1,
    marginRight: 12,
  },
  iconButton: {
    paddingLeft: 8,
    paddingRight: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black6,
    justifyContent: 'center',
    padding: RFValue(16),
  },
  modalInner: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: RFValue(10),
    overflow: 'hidden',
    flex: 0.85,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: RFValue(10),
  },
  webviewWrapper: {
    flex: 1,
    paddingBottom: RFValue(10),
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shimmer: {
    marginHorizontal: 20,
    marginBottom: 16,
    height: 200,
    borderRadius: 8,
    width: '90%',
  },
  errorText: {
    color: 'red',
    fontSize: RFValue(14),
  },
  loaderOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default DocumentDetailList;