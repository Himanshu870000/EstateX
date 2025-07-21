import React, {useContext} from 'react';
import {View, TouchableOpacity, Image, StyleSheet} from 'react-native';
import Imagepath from '../Utils/imagepath';
import {DrawerActions, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {ThemeContext} from '../theme/ThemeProvider';

type HeaderProps = {
  onMenuPress?: () => void;
  onSearchPress?: () => void;
  onNotificationPress?: () => void;
};

const Header: React.FC<HeaderProps> = ({
  onMenuPress,
  onSearchPress,
  onNotificationPress,
}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  return (
    <View style={[styles.container]}>
      {colors?.currentTheme=='light' ?<Imagepath.Logo style={styles.logo}/> : <Imagepath.Logo_Dark style={styles.logo}/>}

      <View style={styles.rightIcons}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Notifications')}
          style={styles.iconSpacing}>
          {colors?.currentTheme=='light' ? 
          <Imagepath.NOTIFICATION_SVG width={35} height={35}/> :<Imagepath.NOTIFICATION_White width={25} height={25}  />}
        </TouchableOpacity>
        {/* 
        <TouchableOpacity onPress={onSearchPress} style={styles.iconSpacing}>
          <Imagepath.SEARCH_SVG width={35} height={35} />
        </TouchableOpacity> */}

        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={styles.iconSpacing}>
         { colors?.currentTheme=='light' ?<Imagepath.HAMICON_SVG width={30} height={30}/>:<Imagepath.HAMICON_SVG_w width={30} height={30}/> }
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;

const style = (colors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    paddingVertical: 10,
    paddingHorizontal:10
  },
  logo: {
    width: 100,
    height: 50,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: '1%',
  },
  iconSpacing: {
    marginLeft: 6,
    marginRight: 15,
  },
});
