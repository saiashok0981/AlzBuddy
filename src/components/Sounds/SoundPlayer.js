// components/Sounds/SoundPlayer.js
import React from "react";
import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";

export default function SoundPlayer() {
  const navigation = useNavigation();
  const route = useRoute();
  const { sound } = route.params;

  const handlePlay = () => {
    if (sound?.url) {
      WebBrowser.openBrowserAsync(sound.url); // opens YouTube link in-app
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>⬅ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{sound?.title}</Text>

      {/* Play Button */}
      <TouchableOpacity style={styles.playButton} onPress={handlePlay}>
        <Text style={styles.playButtonText}>▶ Play on YouTube</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fde68a",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  backButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    position: "absolute",
    top: 10,
    left: 10,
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
    textAlign: "center",
  },
  playButton: {
    backgroundColor: "#16a34a",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  playButtonText: {
    color: "white",
    fontWeight: "700",
    fontSize: 16,
  },
});
