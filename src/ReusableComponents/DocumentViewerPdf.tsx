import React from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  StyleSheet,
} from 'react-native';
import Pdf from 'react-native-pdf';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import {RFValue} from 'react-native-responsive-fontsize';

interface DocumentViewerWebProps {
  modalVisible: boolean;
  selectedDocumentUrl: string | null; // Can be base64 string or URL
  onClose: () => void;
  loading?: boolean; // Optional loading prop
}

const DocumentViewerPdf: React.FC<DocumentViewerWebProps> = ({
  modalVisible,
  selectedDocumentUrl,
  onClose,
  loading = false,
}) => {
  // Function to detect if the data is base64 or URL
  const isBase64Data = (data: string): boolean => {
    // Check if it's a URL (starts with http/https)
    if (data.startsWith('http://') || data.startsWith('https://')) {
      return false;
    }
    
    // Check if it's already a data URI
    if (data.startsWith('data:')) {
      return false;
    }
    
    // Check if it looks like base64 (contains only valid base64 characters)
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    return base64Regex.test(data) && data.length > 100; // Reasonable length for PDF base64
  };

  // ✅ Construct pdf source based on data type
  const getPdfSource = () => {
    if (!selectedDocumentUrl) {
      console.log('📄 No document URL provided');
      return null;
    }

    const isBase64 = isBase64Data(selectedDocumentUrl);
    console.log('📄 PDF data type detection:', {
      isBase64,
      dataLength: selectedDocumentUrl.length,
      preview: selectedDocumentUrl.substring(0, 50) + '...'
    });

    if (isBase64) {
      // Handle base64 data (DocumentDetailList case)
      console.log('📄 Using base64 data for PDF');
      return {uri: `data:application/pdf;base64,${selectedDocumentUrl}`};
    } else {
      // Handle URL data (InvoiceDetails/BookingDetails fallback case)
      console.log('📄 Using URL data for PDF');
      return {uri: selectedDocumentUrl};
    }
  };

  const pdfSource = getPdfSource();

  return (
    <Modal visible={modalVisible} transparent animationType="fade">
      <View style={styles.modalBackground}>
        <View style={styles.modalInner}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Imagepath.CLOSE_SVG width={30} height={30} />
          </TouchableOpacity>

          <View style={styles.pdfWrapper}>
            {loading || (!selectedDocumentUrl && modalVisible) ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={GlobalStyles.colors.Primary_Blue}
                />
                <Text style={styles.loadingText}>Loading PDF...</Text>
              </View>
            ) : pdfSource ? (
              <Pdf
                source={pdfSource}
                style={{flex: 1}}
                onLoadComplete={pages => {
                  console.log(`✅ PDF loaded successfully with ${pages} pages`);
                }}
                onError={error => {
                  console.error('❌ PDF load error:', error);
                  console.error('❌ PDF source that failed:', pdfSource);
                }}
                onLoadProgress={progress => {
                  console.log(`📄 PDF loading progress: ${Math.round(progress * 100)}%`);
                }}
                
                enablePaging={true}
                enableRTL={false}
                enableAnnotationRendering={true}
                enableAntialiasing={true}
                fitPolicy={0} // Fit to width
                spacing={10}
                password=""
                scale={1.0}
                minScale={0.5}
                maxScale={3.0}
                horizontal={false}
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
    </Modal>
  );
};

export default DocumentViewerPdf;

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black6,
    justifyContent: 'center',
    padding: RFValue(16),
  },
  modalInner: {
    borderRadius: RFValue(10),
    overflow: 'hidden',
    flex: 0.85,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: RFValue(10),
  },
  pdfWrapper: {
    flex: 1,
    paddingBottom: RFValue(10),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  loadingText: {
    marginTop: RFValue(10),
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Primary_Blue,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  errorText: {
    color: 'red',
    fontSize: RFValue(14),
    textAlign: 'center',
    marginHorizontal: RFValue(20),
  },
});
