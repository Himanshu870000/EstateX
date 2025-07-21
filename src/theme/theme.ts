import GlobalStyles from "../assets/GlobalStyles/ColorCode";

const { colors } = GlobalStyles;

export const lightTheme = {
  background: colors.White,          // #FFFFFF
  Light_Grey: colors.Light_Grey,          // 
  card: colors.Half_White,           // #f8f8f8
  text: colors.Black,                // #000000
  border: colors.Silver_Gray,        // #c7c4c4
  heading: colors.Dark_Blue,         // #02468f
  primary: colors.Primary_Blue,      // #0077BD
  secondary: colors.Secondary_Blue,  // #0d45cc
  grey: colors.Grey,                 // #939393
  bg: colors.Light_Bg,                  // rgba(244, 244, 244, 1)
  bgcard: colors.White,              // #FFFFFF
  white: colors.White,            // #FFFFFF
  currentTheme:'light',
};

export const darkTheme = {
  background: colors.BlackBg,          // #141414
  Light_Grey: colors.BlackBg,          // 
  card: colors.Dark_Grey,            // #585858
  text: colors.White,                // #FFFFFF
  border: colors.Cement_Gray,        // #ababab
  heading: colors.Light_Blue,        // #E8F6FF
  primary: colors.Primary_Green,     // #21B354
  secondary: colors.Dark_Blue,       // #02468f
  grey: colors.Light_Grey,           // #f4f4f4
  bg: colors.BlackBg,                // #141414
  bgcard: colors.Dark_Card_Bg,            // #5E5E5E
  white: colors.White,            // #5E5E5E
  currentTheme:'dark',
};
