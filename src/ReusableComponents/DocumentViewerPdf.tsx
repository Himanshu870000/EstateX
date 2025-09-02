import React from "react";
import {
  Modal,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  StyleSheet,
} from "react-native";
import Pdf from "react-native-pdf";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import Imagepath from "../Utils/imagepath";
import { RFValue } from "react-native-responsive-fontsize";

interface DocumentViewerWebProps {
  modalVisible: boolean;
  selectedDocumentUrl: string | null; // base64 string
  onClose: () => void;
}

const DocumentViewerPdf: React.FC<DocumentViewerWebProps> = ({
  modalVisible,
  selectedDocumentUrl,
  onClose,
}) => {
  // ✅ Construct pdf source for react-native-pdf
  const pdfSource = selectedDocumentUrl
    ? { uri: `data:application/pdf;base64,${selectedDocumentUrl}` }
    : null;

  return (
    <Modal visible={modalVisible} transparent animationType="fade">
      <View style={styles.modalBackground}>
        <View style={styles.modalInner}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Imagepath.CLOSE_SVG width={30} height={30} />
          </TouchableOpacity>

          <View style={styles.pdfWrapper}>
            {pdfSource ? (
              <Pdf
                source={pdfSource}
                style={{ flex: 1 }}
                onLoadComplete={(pages) => {
                  console.log(`✅ PDF loaded with ${pages} pages`);
                }}
                onError={(error) => {
                  console.error("❌ PDF load error:", error);
                }}
                activityIndicator={<ActivityIndicator size="large" color={GlobalStyles.colors.Primary_Blue} />}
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
    justifyContent: "center",
    padding: RFValue(16),
  },
  modalInner: {
    borderRadius: RFValue(10),
    overflow: "hidden",
    flex: 0.85,
  },
  closeButton: {
    alignSelf: "flex-end",
    padding: RFValue(10),
  },
  pdfWrapper: {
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
