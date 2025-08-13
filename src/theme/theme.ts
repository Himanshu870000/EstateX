import GlobalStyles from "../assets/GlobalStyles/ColorCode";

const { colors } = GlobalStyles;

export const lightTheme = {
  background: colors.Semi_transparent,          // #FFFFFF
  Light_Grey: colors.Light_Grey,     
  card: colors.Half_White,           // #f8f8f8
  text: colors.Black,                // #000000
  text1: colors.Bright_Grey,                // #232323
  text2: colors.Dark_Grey,                // #585858
  text3: colors.Dark_Grey,         // #EBEAEA
  text4: colors.Dark_Grey,         // #EBEAEA
  text5: colors.Dark_Blue,         // #EBEAEA
  border: colors.Silver_Gray,        // #c7c4c4
  heading: colors.Dark_Blue,         // #02468f
  primary: colors.Primary_Blue,      // #0077BD
  secondary: colors.Secondary_Blue,  // #0d45cc
  grey: colors.Grey,                 // #939393
  bg: colors.Light_Bg,                  // rgba(244, 244, 244, 1)
  bgcard: colors.White,              // #FFFFFF
  white: colors.White,            // #FFFFFF
  BorderColor: colors.BorderColor1,            // #FFFFFF
  Sky_Blue:colors.Dark_Blue,
  ViewTextColor:colors.Primary_Blue,
  drawerBg:'rgba(255, 255, 255, 0.7)',
  currentTheme:'light',
  Visit_Card: colors.White,
  Faq_Card:colors.Light_Blue,
  Cancel_card:colors.White
};

export const darkTheme = {
  background: colors.BlackBg,          // #141414
  Light_Grey: colors.BlackBg,          // 
  card: colors.Dark_Grey,            // #585858
  text: colors.White,                // #FFFFFF
  text1: colors.White,                // #000000
  text2: colors.White, 
  text3: colors.GrayShadow,         // #EBEAEA
  text4: colors.GrayShadow1,         // #EBEAEA
  text5: colors.White,         // #02468f
  border: colors.Cement_Gray,        // #ababab
  heading: colors.Light_Blue,        // #E8F6FF
  primary: colors.Primary_Green,     // #21B354
  secondary: colors.White,       // #02468f
  grey: colors.Light_Grey,           // #f4f4f4
  bg: colors.BlackBg,                // #141414
  bgcard: colors.Dark_Card_Bg,            // #262626
  white: colors.White,            // 
  BorderColor: colors.BorderColor,         // #5E5E5E
  Sky_Blue:colors.Sky_Blue,
  ViewTextColor:colors.Blue,
  drawerBg:'#3c3c3c',
  currentTheme:'dark',
  Visit_Card: colors.grayCard,
  Faq_Card:colors.Light_Grey,
  Cancel_card:colors.BlackBg
}
