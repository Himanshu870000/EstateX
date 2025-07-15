import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import BaseText from "../Common/BaseText";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const billingQueries = [
  "I paid a token amount. Do I still pay 10% as first installment?",
  "Invoice says 7.5% GST, but only 5% charged?",
];

const billingAnswers = [
  "No, it’s 10% minus the token/booking amount already paid.",
  "7.5% = GST on land + building. 5% GST is for building only.",
];

const Billing: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAnswer = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        {billingQueries.map((q, i) => (
          <View key={i}>
            <TouchableOpacity onPress={() => toggleAnswer(i)}>
              <View
                style={[
                  styles.queryContainer,
                  openIndex === i && styles.activeQueryContainer,
                ]}
              >
                <View style={styles.row}>
                  <BaseText
                    style={[
                      styles.queryBaseText,
                      openIndex === i && styles.activeBaseText,
                    ]}
                  >
                    {q}
                  </BaseText>
                  <View style={styles.icon}>
                    {openIndex === i ? (
                      <Imagepath.DOWN_ARROW_WHITE_SVG />
                    ) : (
                      <Imagepath.DOWN_ARROW_BLACK_SVG />
                    )}
                  </View>
                </View>
              </View>
            </TouchableOpacity>

            {openIndex === i && (
              <View style={styles.answerContainer}>
                <BaseText style={styles.answerBaseText}>{billingAnswers[i]}</BaseText>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
  },
  contentContainer: {
    gap: 16,
  },
  queryContainer: {
    backgroundColor:GlobalStyles.colors.White,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  activeQueryContainer: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  queryBaseText: {
    fontSize: RFValue(16),
    flex: 1,
  },
  activeBaseText: {
    color: GlobalStyles.colors.White,
  },
  answerContainer: {
    backgroundColor: GlobalStyles.colors.Light_Blue,
    padding: 14,
    borderRadius: 10,
    marginTop: 6,
    marginBottom: 12,
  },
  answerBaseText: {
    fontSize: RFValue(16),

    color: GlobalStyles.colors.Grey,
    lineHeight: 20,
  },
  icon: {
    width: 20,
    height: 20,
    marginLeft: 12,
  },
});

export default Billing;
