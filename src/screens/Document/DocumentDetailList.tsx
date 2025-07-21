import React, {useState} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Modal,
  Image,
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
import DocumentViewer from '../../ReusableComponents/DocumentViewer';

const TABS = ['My Documents', 'Property Documents'];

const DocumentDetailList = ({route}) => {
  const [activeTab, setActiveTab] = useState('My Documents');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const documentsData = route.params;
  console.log('documents data ---->', documentsData);

  const myDocuments = documentsData?.item?.documents?.my_documents;
  const propertyDocuments = documentsData?.item?.documents?.property_documents;

  // const myDocuments = [
  //   'Booking Form',
  //   'Invoice Copy',
  //   'Receipts',
  //   'Agreement of Sale',
  //   'Sale Deed',
  //   'Handover & Possession Letter',
  //   'Sale Deed Acknowledgement',
  //   'Tripartite Agreement',
  //   'Builder NOC',
  // ];

  // const propertyDocuments = ['Approved Building Plan', 'Floor Plan'];

  const documents =
    activeTab === 'My Documents' ? myDocuments : propertyDocuments;

  const handleToggle = (index: number) => {
    setOpenIndex(index);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <BackButton onPress={() => navigation.goBack()} />
        <BaseTextBold style={styles.headerTitle}>
          Ramky One Odyssey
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
            <View key={item.id} style={styles.itemContainer}>
              <View style={styles.itemRow}>
                <BaseText style={styles.itemBaseText}>{item.name}</BaseText>

                <TouchableOpacity onPress={() => handleToggle(index)}>
                  <Imagepath.ATTACHMENT_SVG />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <DocumentViewer
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setOpenIndex(null);
        }}
        uri={documents[openIndex]?.view_url}
        fileType={documents[openIndex]?.file_type}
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

            <View style={styles.imageWrapper}>
              {openIndex !== null && (
                <Image
                  source={{uri: documents[openIndex]?.view_url}}
                  style={styles.documentImage}
                  resizeMode="contain"
                />
              )}
            </View>
          </View>
        </View>
      </Modal> */}
    </SafeAreaView>
  );
};

export default DocumentDetailList;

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
    borderBottomWidth: 1,
    borderBottomColor: GlobalStyles.colors.Primary_Grey,
    paddingHorizontal: 20,
    marginHorizontal: 20,
  },
  tabItem: {
    marginRight: 50,
  },
  tabBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Gray,
  },
  activeTabBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
  },
  underline: {
    marginTop: 6,
    height: 2,
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    width: '100%',
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  itemContainer: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: GlobalStyles.colors.Light_Gray,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  itemBaseText: {
    fontSize: RFValue(15),
    color: GlobalStyles.colors.Black,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalInner: {
    width: '90%',
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 160,
    right: 5,
    zIndex: 2,
  },
  documentImage: {
    width: '100%',
    height: 300,
    borderRadius: 10,
  },

  imageWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
