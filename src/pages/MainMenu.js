// ===== src/pages/MainMenu.js =====
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";

const MainMenu = () => {
  const navigation = useNavigation();

  const menuItems = [
    { id: "sounds", title: "Sounds", icon: "🔊", path: "SoundCategories" },
    { id: "games", title: "Games", icon: "🏆", path: "GameMenu" },
    { id: "pictures", title: "Pictures", icon: "📷", path: "PictureCategories" },
    { id: "daily", title: "Daily", icon: "📅", path: "DailyCalendar" },
    { id: "emergency", title: "Emergency", icon: "🚨", path: "EmergencyContact" }, 
    { id: "geofencing", title: "GeoFencing", icon: "📍", path: "GeoFencing" },
  ];

  const goHome = () => {
    navigation.navigate("RoleSelection");
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goHome}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>AlzBuddy</Text>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.instruction}>
          Click on one of the buttons to begin activity
        </Text>

        <View style={styles.menuButtons}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuButton}
              onPress={() => navigation.navigate(item.path)}
            >
              <Text style={styles.menuText}>{item.title}</Text>
              <Text style={styles.menuIcon}>{item.icon}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default MainMenu;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", padding: 20 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  backButton: { fontSize: 22, marginRight: 15 },
  title: { fontSize: 24, fontWeight: "bold" },
  content: { alignItems: "center" },
  instruction: { fontSize: 16, color: "#555", marginBottom: 20 },
  menuButtons: { width: "100%" },
  menuButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginVertical: 10,
    elevation: 2,
  },
  menuText: { fontSize: 18, fontWeight: "500" },
  menuIcon: { fontSize: 22 },
});
