// components/Pictures/PictureCategories.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  FlatList,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { pictureService } from "../../services/pictureService";
import Header from "../common/Header";

const PictureCategories = () => {
  const navigation = useNavigation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await pictureService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error loading categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryId) => {
    navigation.navigate("PictureViewer", { categoryId });
  };

  if (loading) {
    return (
      <ActivityIndicator size="large" style={{ flex: 1, justifyContent: "center" }} />
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title="Pictures"
        onBack={() => navigation.navigate("MainMenu")}
        showSettings={true}
      />

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.button}
            onPress={() => handleCategoryClick(item.id)}
          >
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.icon}>{item.icon}</Text>
          </TouchableOpacity>
        )}
      />

      {/* 🚀 Direct button for Family Pictures */}
      <TouchableOpacity
        style={styles.familyButton}
        onPress={() => navigation.navigate("FamilyPictures")}
      >
        <Text style={styles.familyButtonText}>Go to Family Pictures</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  grid: { justifyContent: "center" },
  button: {
    flex: 1,
    margin: 8,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#e0f2fe",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "bold" },
  icon: { fontSize: 28, marginTop: 8 },

  // New button styles
  familyButton: {
    marginTop: 20,
    backgroundColor: "#4f46e5",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  familyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default PictureCategories;
