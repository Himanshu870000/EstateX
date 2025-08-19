import React, { ReactNode, useContext } from "react";
import { View, StyleSheet, ViewStyle, StyleProp } from "react-native";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import { ThemeContext } from "../theme/ThemeProvider";

type CardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const Card: React.FC<CardProps> = ({ children, style }) => {
  const { colors } = useContext(ThemeContext);
  const styles = styled(colors);
  return <View style={[styles.card, style]}>{children}</View>;
};

const styled = (colors: any) => StyleSheet.create({
  card: {
    backgroundColor: colors.bgcard,
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.BorderColor,
    shadowColor: GlobalStyles.colors.ShadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  }
});

export default Card;
