// ===== src/components/common/Header.js =====
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const Header = ({ title, onBack, showSettings, showHelp }) => {
  return (
    <View style={styles.header}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.icon}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
      ) : (
        <View style={styles.icon} />
      )}

      <Text style={styles.title}>{title}</Text>

      {showSettings ? (
        <TouchableOpacity onPress={() => alert("Settings clicked")} style={styles.icon}>
          <Ionicons name="settings" size={24} color="white" />
        </TouchableOpacity>
      ) : showHelp ? (
        <TouchableOpacity onPress={() => alert("Help clicked")} style={styles.icon}>
          <Ionicons name="help-circle" size={24} color="white" />
        </TouchableOpacity>
      ) : (
        <View style={styles.icon} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#4f46e5",
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  title: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  icon: {
    width: 40,
    alignItems: "center",
  },
});

export default Header;
