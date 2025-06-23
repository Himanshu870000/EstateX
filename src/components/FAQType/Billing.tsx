import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Card from "../../ReusableComponents/Card";
import Imagepath from "../../Utils/imagepath";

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
              <Card
                style={[
                  styles.card,
                  openIndex === i && styles.activeCard,
                ]}
              >
                <View style={styles.row}>
                  <Text
                    style={[
                      styles.queryText,
                      openIndex === i && styles.activeText,
                    ]}
                  >
                    {q}
                  </Text>

                  {openIndex === i ? (
                    <View style={styles.icon}>
                    <Imagepath.DOWN_ARROW_WHITE_SVG />
                    </View>
                  ) : (
                  <View style={styles.icon}>
                    <Imagepath.DOWN_ARROW_BLACK_SVG />
                    </View>
                  )}
                </View>
              </Card>
            </TouchableOpacity>

            {openIndex === i && (
              <Card style={styles.answerCard}>
                <Text style={styles.answerText}>{billingAnswers[i]}</Text>
              </Card>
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
    backgroundColor: "#fff",
  },
  contentContainer: {
    padding: 16,
    gap: 16,
  },
  card: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
  },
  activeCard: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
  },
  answerCard: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: GlobalStyles.colors.Light_Blue,
    marginTop: 4,
  },
  queryText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  activeText: {
    color: "#fff",
  },
  answerText: {
    fontSize: 15,
    color: "#333",
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  icon: {
    width: 20,
    height: 20,
  },
});

export default Billing;
