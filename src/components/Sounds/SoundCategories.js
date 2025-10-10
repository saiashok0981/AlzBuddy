// components/Sounds/SoundCategories.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import { useNavigation } from "@react-navigation/native";

const sounds = [
  { id: "1", title: "Calm Ocean Waves", url: "https://www.youtube.com/watch?v=c1IpOM71PnY" },
  { id: "2", title: "Rain Sounds for Sleep", url: "https://www.youtube.com/watch?v=Ft9NQcg_reA" },
  { id: "3", title: "Relaxing Piano Music", url: "https://www.youtube.com/watch?v=sAcj8me7wGI&list=RDsAcj8me7wGI&start_radio=1" },
  { id: "4", title: "Forest Birds Singing", url: "https://www.youtube.com/watch?v=XxP8kxUn5bc" },
];

export default function SoundCategories() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>⬅ Go Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>🎶 Soothing Sounds 🎶</Text>

      <FlatList
        data={sounds}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => navigation.navigate("SoundPlayer", { sound: item })}  
            >
              <Text style={styles.linkButtonText}>▶ Play</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fef3c7",
    padding: 20,
    alignItems: "center",
  },
  backButton: {
    backgroundColor: "#6b7280",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  backButtonText: {
    color: "white",
    fontWeight: "600",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#1f2937",
  },
  grid: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#111827",
    textAlign: "center",
  },
  linkButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  linkButtonText: {
    color: "white",
    fontWeight: "600",
  },
});
