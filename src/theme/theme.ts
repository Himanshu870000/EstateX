// theme.ts

import GlobalStyles from "../assets/GlobalStyles/ColorCode";



const { colors } = GlobalStyles;

export const lightTheme = {
  background: colors.White,
  card: colors.Half_White,
  text: colors.Black,
  border: colors.Silver_Gray,
  heading: colors.Dark_Blue,
  primary: colors.Primary_Blue,
  secondary: colors.Secondary_Blue,
  grey: colors.Grey,
  bg: colors.White,
};

export const darkTheme = {
  background: colors.Black,
  card: colors.Dark_Grey,
  text: colors.White,
  border: colors.Cement_Gray,
  heading: colors.Light_Blue,
  primary: colors.Primary_Green,
  secondary: colors.Dark_Blue,
  grey: colors.Light_Grey,
  bg: colors.BlackBg,
};
