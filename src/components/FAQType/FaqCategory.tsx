import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import { RFValue } from "react-native-responsive-fontsize"
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";


interface FAQ {
  question: string;
  answer: string;
}

const FaqCategory = ({ data }: { data: FAQ[] }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAnswer = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <ScrollView contentContainerStyle={styles.contentContainer}>
      {data.map((item, i) => (
        <View key={i}>
          <TouchableOpacity onPress={() => toggleAnswer(i)}>
            <View
              style={[
                styles.queryContainer,
                openIndex === i && styles.activeQueryContainer,
              ]}
            >
              <View style={styles.row}>
                <Text
                  style={[
                    styles.queryText,
                    openIndex === i && styles.activeText,
                  ]}
                >
                  {item.question}
                </Text>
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
              <Text style={styles.answerText}>{item.answer}</Text>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    padding: 16,
    gap: 16,
  },
  queryContainer: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: GlobalStyles.colors.Black,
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
  queryText: {
    fontSize: RFValue(13),
    color: GlobalStyles.colors.Black,
    flex: 1,
  },
  activeText: {
    color: GlobalStyles.colors.White,
  },
  answerContainer: {
    backgroundColor: GlobalStyles.colors.Light_Blue,
    padding: 14,
    borderRadius: 10,
    marginTop: 6,
    marginBottom: 12,
  },
  answerText: {
    fontSize: RFValue(13),
    lineHeight: 20,
    color:GlobalStyles.colors.Black

  },
  icon: {
    width: wp(20),
    height: hp(20),
    marginLeft: 12,
  },
});

export default FaqCategory;
