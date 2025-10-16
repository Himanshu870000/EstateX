import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import BaseTextBold from '../components/Common/BaseTextBold';
import BaseText from '../components/Common/BaseText';
import { RFValue } from 'react-native-responsive-fontsize';
import { ThemeContext } from '../theme/ThemeProvider';
import { useContext } from 'react';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';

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
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [conversionError, setConversionError] = useState<string | null>(null);

  useEffect(() => {
    if (pdfBlob && visible) {
      // console.log('🔄 Converting PDF blob to base64...');
      setConversionError(null);
      
      // Convert blob to base64 data URL for React Native
      const reader = new FileReader();
      
      reader.onload = () => {
        try {
          const base64Data = reader.result as string;
          // console.log('✅ PDF converted to base64, length:', base64Data.length);
          setPdfUrl(base64Data);
        } catch (error) {
          console.error('❌ Error converting PDF to base64:', error);
          setConversionError('Failed to convert PDF data');
        }
      };
      
      reader.onerror = () => {
        console.error('❌ FileReader error:', reader.error);
        setConversionError('Failed to read PDF data');
      };
      
      try {
        reader.readAsDataURL(pdfBlob);
      } catch (error) {
        console.error('❌ Error starting FileReader:', error);
        setConversionError('Failed to process PDF data');
      }
    } else {
      setPdfUrl(null);
      setConversionError(null);
    }
  }, [pdfBlob, visible]);

  const handleClose = () => {
    setPdfUrl(null);
    setConversionError(null);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Imagepath.CLOSE_ICON_SVG />
          </TouchableOpacity>
          <BaseTextBold style={styles.title}>Invoice Document</BaseTextBold>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <BaseText style={styles.loadingText}>Loading PDF...</BaseText>
            </View>
          )}

          {(error || conversionError) && (
            <View style={styles.errorContainer}>
              <BaseTextBold style={styles.errorTitle}>Error Loading PDF</BaseTextBold>
              <BaseText style={styles.errorText}>{error || conversionError}</BaseText>
              <TouchableOpacity style={styles.retryButton} onPress={onClose}>
                <BaseTextBold style={styles.retryButtonText}>Close</BaseTextBold>
              </TouchableOpacity>
            </View>
          )}

          {!loading && !error && !conversionError && pdfUrl && (
            <WebView
              source={{
                html: `
                  <!DOCTYPE html>
                  <html>
                    <head>
                      <meta name="viewport" content="width=device-width, initial-scale=1.0">
                      <style>
                        body {
                          margin: 0;
                          padding: 0;
                          background-color: #f5f5f5;
                        }
                        .pdf-container {
                          width: 100%;
                          height: 100vh;
                          display: flex;
                          justify-content: center;
                          align-items: center;
                        }
                        .pdf-viewer {
                          width: 100%;
                          height: 100%;
                          border: none;
                        }
                      </style>
                    </head>
                    <body>
                      <div class="pdf-container">
                        <iframe 
                          src="${pdfUrl}" 
                          class="pdf-viewer"
                          type="application/pdf"
                        ></iframe>
                      </div>
                    </body>
                  </html>
                `
              }}
              style={styles.webview}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              renderLoading={() => (
                <View style={styles.webviewLoading}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              )}
              onError={(syntheticEvent) => {
                const { nativeEvent } = syntheticEvent;
                console.error('WebView error:', nativeEvent);
                Alert.alert('Error', 'Failed to load PDF document');
              }}
              onLoadEnd={() => {
                // console.log('✅ WebView loaded PDF successfully');
              }}
              onMessage={(event) => {
                // console.log('📄 WebView message:', event.nativeEvent.data);
              }}
              injectedJavaScript={`
                // Add some debugging to check if PDF is loaded
                setTimeout(() => {
                  const iframe = document.querySelector('iframe');
                  if (iframe) {
                    // console.log('📄 Iframe found:', iframe.src);
                    iframe.onload = () => {
                      // console.log('📄 PDF iframe loaded successfully');
                      window.ReactNativeWebView.postMessage('PDF_LOADED');
                    };
                    iframe.onerror = () => {
                      // console.log('❌ PDF iframe failed to load');
                      window.ReactNativeWebView.postMessage('PDF_ERROR');
                    };
                  }
                }, 1000);
                true;
              `}
            />
          )}

          {!loading && !error && !conversionError && !pdfUrl && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <BaseText style={styles.loadingText}>Converting PDF...</BaseText>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const style = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.White,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.BorderColor,
    backgroundColor: colors.background,
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: RFValue(18),
    color: colors.text1,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: RFValue(16),
    color: colors.text3,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: RFValue(18),
    color: colors.text1,
    marginBottom: 8,
  },
  errorText: {
    fontSize: RFValue(14),
    color: colors.text3,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
  },
  webview: {
    flex: 1,
  },
  webviewLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});

export default PDFViewer;
