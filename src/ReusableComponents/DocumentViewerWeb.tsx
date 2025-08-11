import React from "react";
import {
  Modal,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import WebView from "react-native-webview";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import Imagepath from "../Utils/imagepath";
import { RFValue } from "react-native-responsive-fontsize";
import { hp, wp } from "../Utils/Responsive";

interface DocumentViewerWebProps {
  modalVisible: boolean;
  selectedDocumentUrl: string | null;
  onClose: () => void;
}

const DocumentViewerWeb: React.FC<DocumentViewerWebProps> = ({
  modalVisible,
  selectedDocumentUrl,
  onClose,
}) => {
  const {height}=useWindowDimensions();
  return (
    <Modal visible={modalVisible} transparent animationType="fade">
      <View style={styles.modalBackground}>
        <View style={styles.modalInner}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Imagepath.CLOSE_SVG width={30} height={30} />
          </TouchableOpacity>

          <View style={styles.webviewWrapper}>
            {selectedDocumentUrl ? (
              <WebView
                source={{ uri: selectedDocumentUrl }}
                style={{ flex: 1 }}
                originWhitelist={["*"]}
                startInLoadingState={true}
                renderLoading={() => (
                  <ActivityIndicator
                    size="large"
                    color={GlobalStyles.colors.Primary_Blue}
                    style={{ position:'absolute',top:'50%',left:'50%'}}
                  />
                )}
                renderError={(errorName) => (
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
    </Modal>
  );
};

export default DocumentViewerWeb;

const styles = StyleSheet.create({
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "red",
    fontSize: RFValue(14),
  },
});
