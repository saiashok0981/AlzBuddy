// components/Pictures/PictureViewer.js
import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { pictureService } from "../../services/pictureService";
import Header from "../common/Header";

const PictureViewer = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { categoryId } = route.params;

  const [pictures, setPictures] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categoryInfo, setCategoryInfo] = useState(null);

  useEffect(() => {
    loadPictures();
  }, [categoryId]);

  const loadPictures = async () => {
    try {
      setLoading(true);
      const data = await pictureService.getPicturesByCategory(categoryId);
      setPictures(data.pictures);
      setCategoryInfo(data.category);
      setCurrentIndex(0);
    } catch (error) {
      console.error("Error loading pictures:", error);
    } finally {
      setLoading(false);
    }
  };

  const previousPicture = () => currentIndex > 0 && setCurrentIndex(currentIndex - 1);
  const nextPicture = () => currentIndex < pictures.length - 1 && setCurrentIndex(currentIndex + 1);

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: "center" }} />;
  if (!pictures.length) return <Text style={styles.noPictures}>No pictures found in this category.</Text>;

  const currentPicture = pictures[currentIndex];

  return (
    <View style={styles.container}>
      <Header title={categoryInfo?.name || "Pictures"} onBack={() => navigation.navigate("PictureCategories")} showHelp={true} />

      <View style={styles.content}>
        <Text style={styles.title}>{currentPicture.title}</Text>

        <Image source={{ uri: currentPicture.imageUrl }} style={styles.image} resizeMode="contain" />

        {currentPicture.description && <Text style={styles.description}>{currentPicture.description}</Text>}
      </View>

      <View style={styles.nav}>
        <TouchableOpacity style={[styles.navButton, currentIndex === 0 && styles.disabled]} onPress={previousPicture} disabled={currentIndex === 0}>
          <Text style={styles.navText}>PREVIOUS</Text>
        </TouchableOpacity>

        <Text style={styles.counter}>{currentIndex + 1} / {pictures.length}</Text>

        <TouchableOpacity style={[styles.navButton, currentIndex === pictures.length - 1 && styles.disabled]} onPress={nextPicture} disabled={currentIndex === pictures.length - 1}>
          <Text style={styles.navText}>NEXT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  content: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  image: { width: "100%", height: 300, borderRadius: 12 },
  description: { marginTop: 12, fontSize: 16, textAlign: "center", color: "#444" },
  nav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16 },
  navButton: { padding: 10, backgroundColor: "#3b82f6", borderRadius: 8 },
  navText: { color: "#fff", fontWeight: "bold" },
  counter: { fontSize: 16, fontWeight: "bold" },
  disabled: { backgroundColor: "#a5b4fc" },
  noPictures: { flex: 1, textAlign: "center", textAlignVertical: "center", fontSize: 18, color: "#888" },
});

export default PictureViewer;
