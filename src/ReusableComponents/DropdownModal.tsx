import React, {useState} from 'react';
import {
  Modal,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { RFValue } from 'react-native-responsive-fontsize';

const {height: screenHeight} = Dimensions.get('window');

const DropdownModal = ({
  data,
  onSelect,
  placeholder = 'Select',
  style,
}: any) => {
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSelect = (item: any) => {
    setSelected(item);
    onSelect?.(item);
    setSearchQuery('');
    setVisible(false);
  };

  const filteredData = data?.filter((item: any) =>
    item.label?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <View>
      <TouchableOpacity
        style={[styles.dropdownButton, style]}
        onPress={() => setVisible(true)}>
        <BaseText style={styles.buttonBaseText}>
          {selected ? selected.label : placeholder}
        </BaseText>
        <Imagepath.DOWN_ARROW_BLACK_SVG />
      </TouchableOpacity>

      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={() => setVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
          <View style={styles.bottomSheet}>
            {/* Search Input */}
            <TextInput
              placeholder="Search..."
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <FlatList
              data={filteredData}
              keyExtractor={item => item?.value?.toString()}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.item}
                  onPress={() => handleSelect(item)}>
                  <BaseText style={styles.itemBaseText}>{item?.label}</BaseText>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <BaseText style={styles.emptyBaseText}>No items found</BaseText>
              }
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdownButton: {
    padding: 12,
    backgroundColor: GlobalStyles.colors.White,
    borderWidth: 0.3,
    borderRadius: 8,
    justifyContent:'space-between',
  },
  buttonBaseText: {
    fontSize: RFValue(12),
    fontWeight: '700',
    color: GlobalStyles.colors.Dark_Grey,
    marginLeft: 6,
    textAlignVertical:'center'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Slight_Dim,
  },
  bottomSheet: {
    height: screenHeight * 0.5,
    backgroundColor: GlobalStyles.colors.White,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 12,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Grey,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  item: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Grey
  },
  itemBaseText: {
    fontSize: RFValue(14),
  },
  emptyBaseText: {
    textAlign: 'center',
    marginTop: 20,
    color: GlobalStyles.colors.Gray,
  },
});

export default DropdownModal;
