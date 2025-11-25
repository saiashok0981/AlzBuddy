// ===== GameMenu.js =====
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";

const GameMenu = () => {
  const navigation = useNavigation();

  const handleMemoryGameClick = () => {
    navigation.navigate("MemoryGame");
  };

  const handleMatchingGameClick = () => {
    navigation.navigate("MatchingGame");
  };

  const handleScavengerHuntClick = () => {
    navigation.navigate("ObjectHuntGame");
  };

  const handleBackClick = () => {
    navigation.navigate("MainMenu");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Brain Games</Text>
        <Text style={styles.subtitle}>Choose a game to play</Text>
      </View>

      {/* Game Options */}
      <View style={styles.gameOptions}>
        {/* Memory Game */}
        <TouchableOpacity style={styles.gameCard} onPress={handleMemoryGameClick}>
          <View style={styles.gameCardContent}>
            <View style={[styles.gameIcon, styles.gameIconPink]}>
              <Text style={styles.iconText}>🧠</Text>
            </View>
            <View>
              <Text style={styles.gameTitle}>Memory Cards</Text>
              <Text style={styles.gameDescription}>Match pairs of colored cards</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Matching Game */}
        <TouchableOpacity style={styles.gameCard} onPress={handleMatchingGameClick}>
          <View style={styles.gameCardContent}>
            <View style={[styles.gameIcon, styles.gameIconBlue]}>
              <Text style={styles.iconText}>🎯</Text>
            </View>
            <View>
              <Text style={styles.gameTitle}>Matching Game</Text>
              <Text style={styles.gameDescription}>Find and match related pairs</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Scavenger Hunt Game - NEW */}
        <TouchableOpacity style={styles.gameCard} onPress={handleScavengerHuntClick}>
          <View style={styles.gameCardContent}>
            <View style={[styles.gameIcon, { backgroundColor: "#fff7ed" }]}>
              <Text style={styles.iconText}>🕵️</Text>
            </View>
            <View>
              <Text style={styles.gameTitle}>Scavenger Hunt</Text>
              <Text style={styles.gameDescription}>Find real objects in your room!</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Word Game Placeholder */}
        <View style={[styles.gameCard, { opacity: 0.6 }]}>
          <View style={styles.gameCardContent}>
            <View style={[styles.gameIcon, styles.gameIconGreen]}>
              <Text style={styles.iconText}>📝</Text>
            </View>
            <View>
              <Text style={styles.gameTitle}>Word Games</Text>
              <Text style={styles.gameDescription}>Coming Soon</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={handleBackClick}>
        <Text style={styles.backButtonText}>← Back to Main Menu</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#dbeafe",
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
  },
  gameOptions: {
    flexDirection: "column",
    gap: 16,
  },
  gameCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  gameCardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  gameIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  gameIconPink: { backgroundColor: "#fce7f3" },
  gameIconBlue: { backgroundColor: "#dbeafe" },
  gameIconGreen: { backgroundColor: "#d1fae5" },
  iconText: { fontSize: 20 },
  gameTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
  },
  gameDescription: {
    fontSize: 14,
    color: "#6b7280",
  },
  backButton: {
    marginTop: 32,
    backgroundColor: "#6b7280",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 9999,
    alignSelf: "center",
  },
  backButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});

export default GameMenu;