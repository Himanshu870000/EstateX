// components/DocumentModalViewer.tsx
import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Pdf from 'react-native-pdf';
import Icon from 'react-native-vector-icons/Ionicons';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import SmartImage from '../components/Common/SmartImage';

type Props = {
  visible: boolean;
  onClose: () => void;
  uri: string;
  fileType?: 'pdf' | 'image' | 'other';
};

const DocumentViewer = ({visible, onClose, uri, fileType}: Props) => {
  const getFileExtension = (url: string) => {
    try {
      const cleanUrl = url.split('?')[0];
      return cleanUrl.split('.').pop()?.toLowerCase();
    } catch (e) {
      return '';
    }
  };

  const extension = getFileExtension(uri);
  const resolvedType = fileType || extension;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Imagepath.CLOSE_SVG height={28} width={28} />
        </TouchableOpacity>
        <View style={styles.modalContent}>
          {resolvedType === 'pdf' ? (
            <Pdf
              source={{uri}}
              style={styles.pdf}
              onError={error => console.log('PDF error:', error)}
              trustAllCerts={false}
            />
          ) : ['png', 'jpg', 'jpeg'].includes(resolvedType || '') ? (
            <SmartImage
              source={uri}
              style={styles.image}
              showLoader={true}
              useDataUrl={false}
              onLoad={() => {
                // console.log('Document image loaded successfully')
              }}
              onError={(error) => console.error('Document image failed to load:', error)}
            />
          ) : (
            <View style={styles.unsupported}>
              <BaseText>Unsupported file type</BaseText>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '75%',
    backgroundColor: GlobalStyles.colors.White,
    // borderRadius: 12,
    // overflow: 'hidden',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: '6%',
    right: '5%',
    zIndex: 10,
    padding: 5,
  },
  pdf: {
    flex: 1,
    width: '100%',
    // marginTop: 40,
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
    // marginTop: 40,
  },
  unsupported: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
});

export default DocumentViewer;
