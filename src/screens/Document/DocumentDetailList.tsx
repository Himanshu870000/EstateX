import React, {useState} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Modal,
  Text,
  ActivityIndicator,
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

const TABS = ['My Documents', 'Property Documents'];

const DocumentDetailList = ({route}) => {
  const [activeTab, setActiveTab] = useState('My Documents');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const documentsData = route.params;
  const myDocuments = documentsData?.item?.documents?.my_documents || [];
  const propertyDocuments =
    documentsData?.item?.documents?.property_documents || [];

  const documents =
    activeTab === 'My Documents' ? myDocuments : propertyDocuments;

  const handleToggle = (index: number) => {
    setOpenIndex(index);
    setModalVisible(true);
  };

  const selectedDocumentUrl =
    openIndex !== null && documents?.[openIndex]?.view_url
      ? documents[openIndex].view_url
      : null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} style={{width:wp('100')}}>
        <BackButton onPress={() => navigation.goBack()} />
        <BaseTextBold style={styles.headerTitle}>
          {documentsData?.item?.project_name}
        </BaseTextBold>

        <View style={styles.tabRow}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => {
                setActiveTab(tab);
                setOpenIndex(null);
              }}
              style={styles.tabItem}>
              <BaseTextBold
                style={[
                  styles.tabBaseText,
                  activeTab === tab && styles.activeTabBaseText,
                ]}>
                {tab}
              </BaseTextBold>
              {activeTab === tab && <View style={styles.underline} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.list}>
          {documents.map((item, index) => (
            <View key={item.id ?? index} style={styles.row}>
              <BaseText style={styles.itemBaseText} numberOfLines={2}>{item.name}</BaseText>
              <TouchableOpacity onPress={() => handleToggle(index)} style={styles.iconButton}>
                <Imagepath.ATTACHMENT_SVG width={28} height={28} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
      <DocumentViewerWeb
        modalVisible={modalVisible}
        selectedDocumentUrl={selectedDocumentUrl}
        onClose={() => setModalVisible(false)}
      />

      {/* <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalInner}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setModalVisible(false);
                setOpenIndex(null);
              }}>
              <Imagepath.CLOSE_SVG width={30} height={30} />
            </TouchableOpacity>

            <View style={styles.webviewWrapper}>
              {selectedDocumentUrl ? (
                <WebView
                  source={{uri: selectedDocumentUrl}}
                  style={{flex: 1}}
                  originWhitelist={['*']}
                  startInLoadingState={true}
                  renderLoading={() => (
                    <ActivityIndicator
                      size="large"
                      color={GlobalStyles.primaryColor}
                      style={{marginTop: 20}}
                    />
                  )}
                  renderError={errorName => (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>
                        Failed to load document: {errorName}
                      </Text>
                    </View>
                  )}
                />
              ) : (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>
                    No document selected or URL missing
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal> */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: RFValue(20),
    paddingHorizontal: 16,
    marginVertical: 12,
    marginTop: 70,
    marginBottom: 30,
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent:'space-between',
    borderBottomWidth: 1,
    borderBottomColor: GlobalStyles.colors.Primary_Grey,
    width:'92%',
    alignSelf:'center'
  },
  tabItem: {
    // marginRight: 50,
    flex:1,
    justifyContent:'space-between'
  },
  tabBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Gray,
    textAlign:'center'
  },
  activeTabBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
  },
  underline: {
    marginTop: 6,
    height: 3,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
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
    color: GlobalStyles.colors.Black,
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
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: RFValue(16),
  },
  modalInner: {
    backgroundColor: GlobalStyles.white,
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
  errorText: {
    color: 'red',
    fontSize: RFValue(14),
  },
});

export default DocumentDetailList;