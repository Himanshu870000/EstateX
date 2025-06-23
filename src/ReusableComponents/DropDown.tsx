
import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
  ViewStyle,
  TextStyle,
} from "react-native";
import Imagepath from "../Utils/imagepath";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";

type DropdownProps = {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

const Dropdown: React.FC<DropdownProps> = ({
  options,
  selected,
  onSelect,
  style,
  textStyle,
}) => {
  const [visible, setVisible] = useState(false);

  const toggle = () => setVisible(!visible);

  const handleSelect = (item: string) => {
    onSelect(item);
    setVisible(false);
  };

  return (
    <View style={styles.dropdownWrapper}>
      <TouchableOpacity onPress={toggle} style={[styles.card, style]}>
         <Imagepath.DOWN_ARROW_SVG/>
        <Text style={[styles.cardText, textStyle]}>{selected}</Text>
      </TouchableOpacity>

      {visible && (
        <View style={styles.dropdownCard}>
          {options.map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => handleSelect(item)}
              style={styles.dropdownItem}
            >
              <Text style={styles.dropdownText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

export default Dropdown;

const styles = StyleSheet.create({
  dropdownWrapper: {
    position: "relative",
    zIndex: 10,
    marginBottom:12
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor:GlobalStyles.colors.White,
    paddingHorizontal: 12,
    paddingVertical: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Silver_Gray,
    elevation: 2,
  },
  cardText: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    marginLeft:10
  },
  dropdownCard: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginTop: 6,
    paddingVertical: 4,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
  },
});
