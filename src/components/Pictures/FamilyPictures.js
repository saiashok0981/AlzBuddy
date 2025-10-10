import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet, FlatList } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Speech from "expo-speech";
import Header from "../common/Header";

const STORAGE_KEY = "family_pictures";

// Supported languages
const languages = [
  { label: "English", code: "en" },
  { label: "Hindi", code: "hi" },
  { label: "Kannada", code: "kn" },
  { label: "Telugu", code: "te" },
];

const FamilyPictures = ({ navigation }) => {
  const [pictures, setPictures] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState("en"); // default English

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadPictures);
    return unsubscribe;
  }, [navigation]);

  const loadPictures = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setPictures(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading pictures:", error);
    }
  };

  const handleReadDescription = (description) => {
    if (description) {
      Speech.speak(description, {
        language: selectedLanguage,
        rate: 1.0,
      });
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleReadDescription(item.description)}>
      <Image source={{ uri: item.imageUri }} style={styles.image} />
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.desc}>{item.description}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header title="Family Pictures" onBack={() => navigation.goBack()} />

      {/* Language Selector */}
      <View style={styles.languageRow}>
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.languageButton,
              selectedLanguage === lang.code && styles.languageButtonActive,
            ]}
            onPress={() => setSelectedLanguage(lang.code)}
          >
            <Text
              style={[
                styles.languageText,
                selectedLanguage === lang.code && styles.languageTextActive,
              ]}
            >
              {lang.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Show Family Members */}
      {pictures.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No family members yet.</Text>
        </View>
      ) : (
        <FlatList
          data={pictures}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("AddFamilyMember")}
      >
        <Text style={styles.addButtonText}>+ Add Family Member</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  // Language Selector
  languageRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 12,
    flexWrap: "wrap",
  },
  languageButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#e5e7eb",
    margin: 4,
  },
  languageButtonActive: {
    backgroundColor: "#4f46e5",
  },
  languageText: {
    fontSize: 14,
    color: "#111",
    fontWeight: "500",
  },
  languageTextActive: {
    color: "white",
    fontWeight: "bold",
  },

  // Cards
  card: {
    backgroundColor: "#f3f4f6",
    margin: 10,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  image: { width: 100, height: 100, borderRadius: 50, marginBottom: 8 },
  name: { fontSize: 16, fontWeight: "bold" },
  desc: { fontSize: 14, color: "#555", textAlign: "center" },

  // Empty state
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 16, color: "#888" },

  // Add button
  addButton: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    backgroundColor: "#4f46e5",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  addButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
});

export default FamilyPictures;
