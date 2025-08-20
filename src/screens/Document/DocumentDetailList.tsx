import React, {useContext, useState} from 'react';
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

const TABS = ['My Documents', 'Property Documents'];

const DocumentDetailList = ({route}) => {
  const [activeTab, setActiveTab] = useState('My Documents');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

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
                {colors.currentTheme=='light' ?<Imagepath.ATTACHMENT_SVG width={28} height={28} />
                :
                <Imagepath.Eye_D width={28} height={28} />
                }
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
    alignSelf:'center'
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