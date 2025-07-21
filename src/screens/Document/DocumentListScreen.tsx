import React from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  FlatList,
} from 'react-native';
import DocumentCard from '../../components/DocumentCard';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/type';
import BackButton from '../../ReusableComponents/BackButton';
import BaseTextBold from '../../components/Common/BaseTextBold';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import EmptyList from '../../ReusableComponents/EmptyList';
import Imagepath from '../../Utils/imagepath';

type DocumentItem = {
  id: string;
  title: string;
  subtitle: string;
};

const DocumentListScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const documentsData: DocumentItem[] = [
    {
      id: '1',
      title: 'Ramky One Odyssey',
      subtitle: 'My Documents, Project Documents',
    },
    {
      id: '2',
      title: 'Ramky One Karnival',
      subtitle: 'My Documents, Project Documents',
    },
  ];

  const handleCardPress = (item: DocumentItem) => {
    console.log('Pressed:', item.title);
    navigation.navigate('DocumentDetailList');
  };
    const renderItem = ({ item }) => (
    <View style={styles.cardWrapper}>
      <DocumentCard
        title={item.title}
        subtitle={item.subtitle}
        onPress={() => navigation.navigate('DocumentDetailList')}
        imageType={item.id === '1' ? 'doc1' : 'doc2'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <BaseTextBold style={styles.headerBaseText}>Documents</BaseTextBold>
      </View>

      <FlatList
      data={documentsData || []}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={[
        styles.scrollContent,
        documentsData.length === 0 && styles.emptyListContainer,
      ]}
      ListEmptyComponent={
        <EmptyList
          title="No Documents Available"
          description="Your personal and property-related documents will appear here"
          SvgIcon={Imagepath.DocumentsEmpty}
        />
      }
    />

    </SafeAreaView>
  );
};

export default DocumentListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Half_White,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 8,
    paddingHorizontal: 20,
  },
  headerBaseText: {
    fontSize:RFValue(18),
    marginTop: 60
  },
  scrollContent: {
    paddingHorizontal: 0,
    paddingTop: 8,
    paddingBottom: 24,
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

});
