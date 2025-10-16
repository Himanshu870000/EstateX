import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  useWindowDimensions,
  Text,
} from 'react-native';
import Pdf from 'react-native-pdf';
import ReactNativeBlobUtil from 'react-native-blob-util';
import BaseTextBold from '../components/Common/BaseTextBold';
import BaseText from '../components/Common/BaseText';
import { RFValue } from 'react-native-responsive-fontsize';
import { ThemeContext } from '../theme/ThemeProvider';
import { useContext } from 'react';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import { hp, wp } from '../Utils/Responsive';

interface PDFViewerProps {
  visible: boolean;
  pdfBlob: Blob | null;
  onClose: () => void;
  loading: boolean;
  error: string | null;
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  visible,
  pdfBlob,
  onClose,
  loading,
  error,
}) => {
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);
  const {height}=useWindowDimensions();
  const [pdfPath, setPdfPath] = useState<string | null>(null);
  const [conversionError, setConversionError] = useState<string | null>(null);

  useEffect(() => {
    if (pdfBlob && visible) {
      // console.log('🔄 Converting PDF blob to file...');
      setConversionError(null);
      
      // Validate PDF blob before processing
      if (!pdfBlob || pdfBlob.size === 0) {
        console.error('❌ PDF blob is empty or invalid');
        setConversionError('PDF document is empty or not available');
        return;
      }
      
      // Convert blob to file and save it
      const convertBlobToFile = async () => {
        try {
          // Create a temporary file path
          const fileName = `invoice_${Date.now()}.pdf`;
          const filePath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${fileName}`;
          
          // console.log('📁 Saving PDF to:', filePath);
          
          // Convert blob to base64
          const reader = new FileReader();
          reader.onload = async () => {
            try {
              const base64Data = reader.result as string;
              
              // Validate base64 data
              if (!base64Data || base64Data.length < 100) {
                throw new Error('PDF data is too small or invalid');
              }
              
              // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
              const base64Content = base64Data.split(',')[1];
              
              if (!base64Content || base64Content.length < 50) {
                throw new Error('Invalid PDF data format');
              }
              
              // console.log('✅ PDF converted to base64, length:', base64Content.length);
              
              // Write the file using react-native-blob-util
              await ReactNativeBlobUtil.fs.writeFile(filePath, base64Content, 'base64');
              // console.log('✅ PDF file saved successfully');
              
              setPdfPath(filePath);
            } catch (writeError) {
              console.error('❌ Error writing PDF file:', writeError);
              setConversionError('Failed to save PDF file. Please try again.');
            }
          };
          
          reader.onerror = () => {
            console.error('❌ FileReader error:', reader.error);
            setConversionError('Failed to read PDF data. Please try again.');
          };
          
          reader.readAsDataURL(pdfBlob);
          
        } catch (error) {
          console.error('❌ Error converting PDF:', error);
          setConversionError('Failed to convert PDF data. Please try again.');
        }
      };
      
      convertBlobToFile();
    } else {
      setPdfPath(null);
      setConversionError(null);
    }
  }, [pdfBlob, visible]);

  const handleClose = () => {
    // Clean up the temporary file
    if (pdfPath) {
      ReactNativeBlobUtil.fs.unlink(pdfPath).catch((error: any) => {
        console.error('Error deleting temporary file:', error);
      });
    }
    setPdfPath(null);
    setConversionError(null);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalBackground}>
        <View style={styles.modalInner}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Imagepath.CLOSE_SVG width={30} height={30} />
          </TouchableOpacity>

          <View style={styles.webviewWrapper}>
            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={GlobalStyles.colors.Primary_Blue}
                  style={{ position:'absolute',top:'50%',left:'50%'}}
                />
              </View>
            )}

            {(error || conversionError) && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>
                  {error || conversionError}
                </Text>
              </View>
            )}

            {!loading && !error && !conversionError && pdfPath && (
              <Pdf
                source={{ uri: `file://${pdfPath}` }}
                style={styles.pdf}
                onLoadComplete={(numberOfPages, filePath) => {
                  // console.log('✅ PDF loaded successfully, pages:', numberOfPages);
                }}
                onError={(error) => {
                  console.error('❌ PDF error:', error);
                  setConversionError('Failed to load PDF document. Please try again.');
                }}
                onPageChanged={(page, numberOfPages) => {
                  // console.log('📄 Page changed:', page, 'of', numberOfPages);
                }}
                enablePaging={true}
                enableRTL={false}
                enableAnnotationRendering={true}
                trustAllCerts={false}
                onLoadProgress={(percent) => {
                  // console.log('📊 PDF loading progress:', percent);
                }}
              />
            )}

            {!loading && !error && !conversionError && !pdfPath && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={GlobalStyles.colors.Primary_Blue}
                  style={{ position:'absolute',top:'50%',left:'50%'}}
                />
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const style = (colors: any) => StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Black6,
    justifyContent: "center",
    padding: RFValue(16),
  },
  modalInner: {
    // backgroundColor: GlobalStyles.colors.White,
    borderRadius: RFValue(10),
    overflow: "hidden",
    flex: 0.85,
  },
  closeButton: {
    alignSelf: "flex-end",
    padding: RFValue(10),
  },
  webviewWrapper: {
    flex: 1,
    paddingBottom: RFValue(10),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "red",
    fontSize: RFValue(14),
  },
  pdf: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});

export default PDFViewer;
