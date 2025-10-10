// ===== src/components/Games/MatchingGame.js =====
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
  TextInput,
  Modal,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function MatchingGame() {
  const [items, setItems] = useState([]);
  const [pairs, setPairs] = useState([]); // store matched pairs
  const [selected, setSelected] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newImage, setNewImage] = useState(null);
  const [newName, setNewName] = useState("");

  // ---- Load saved items on mount ----
  useEffect(() => {
    const loadData = async () => {
      try {
        const saved = await AsyncStorage.getItem("matchingGameItems");
        if (saved) setItems(JSON.parse(saved));
      } catch (error) {
        console.error("Error loading data:", error);
      }
    };
    loadData();
  }, []);

  // ---- Save items whenever they change ----
  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem("matchingGameItems", JSON.stringify(items));
      } catch (error) {
        console.error("Error saving data:", error);
      }
    };
    if (items.length > 0) saveData();
  }, [items]);

  // Pick image from gallery
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "We need gallery access!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setNewImage(result.assets[0].uri);
      setModalVisible(true); // show modal to enter name
    }
  };

  const addPerson = () => {
    if (!newName.trim() || !newImage) {
      Alert.alert("Missing Info", "Please provide both name and image!");
      return;
    }

    const id = Date.now().toString();
    const person = { id, uri: newImage, name: newName };

    setItems([...items, person]);
    setNewImage(null);
    setNewName("");
    setModalVisible(false);
  };

  // Reset stored data
  const resetGame = async () => {
    Alert.alert("Reset Game", "Are you sure you want to reset?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("matchingGameItems");
            setItems([]);
            setPairs([]);
            setSelected([]);
          } catch (error) {
            console.error("Error resetting:", error);
          }
        },
      },
    ]);
  };

  // Shuffle and prepare two lists (images + names)
  const shuffledImages = [...items].sort(() => Math.random() - 0.5);
  const shuffledNames = [...items].sort(() => Math.random() - 0.5);

  const handleSelect = (type, id) => {
    const newSelected = [...selected, { type, id }];
    setSelected(newSelected);

    if (newSelected.length === 2) {
      const [first, second] = newSelected;
      if (first.type !== second.type) {
        const firstItem = items.find((i) => i.id === first.id);
        const secondItem = items.find((i) => i.id === second.id);

        if (firstItem.id === secondItem.id && !pairs.includes(firstItem.id)) {
          setPairs([...pairs, firstItem.id]);
          Alert.alert("🎉 Matched!", `${firstItem.name} matched!`);
        }
      }
      setTimeout(() => setSelected([]), 1000);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🎯 Matching Game</Text>

      <View style={styles.topButtons}>
        <TouchableOpacity style={styles.addBtn} onPress={pickImage}>
          <Text style={styles.addText}>+ Add Person</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.resetBtn} onPress={resetGame}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Modal for entering name */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Enter Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter name"
              value={newName}
              onChangeText={setNewName}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={addPerson}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={styles.matchingContainer}>
        {/* Image Cards */}
        <View style={styles.column}>
          <Text style={styles.subtitle}>🖼 Images</Text>
          {shuffledImages.map((item) => (
            <TouchableOpacity
              key={item.id + "-img"}
              style={[
                styles.card,
                selected.find((s) => s.id === item.id && s.type === "image")
                  ? styles.selected
                  : null,
                pairs.includes(item.id) ? styles.matched : null,
              ]}
              onPress={() => handleSelect("image", item.id)}
            >
              <Image source={{ uri: item.uri }} style={styles.image} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Name Cards */}
        <View style={styles.column}>
          <Text style={styles.subtitle}>🏷 Names</Text>
          {shuffledNames.map((item) => (
            <TouchableOpacity
              key={item.id + "-name"}
              style={[
                styles.card,
                selected.find((s) => s.id === item.id && s.type === "name")
                  ? styles.selected
                  : null,
                pairs.includes(item.id) ? styles.matched : null,
              ]}
              onPress={() => handleSelect("name", item.id)}
            >
              <Text style={styles.name}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
    backgroundColor: "#fef9c3",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#1f2937",
  },
  topButtons: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  addBtn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
  },
  addText: {
    color: "white",
    fontWeight: "600",
  },
  resetBtn: {
    backgroundColor: "#ef4444",
    padding: 12,
    borderRadius: 8,
  },
  resetText: {
    color: "white",
    fontWeight: "600",
  },
  matchingContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  column: {
    flex: 1,
    alignItems: "center",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  card: {
    width: 120,
    margin: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "white",
    alignItems: "center",
    elevation: 2,
  },
  selected: {
    borderWidth: 2,
    borderColor: "#10b981",
  },
  matched: {
    backgroundColor: "#d1fae5",
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  name: {
    fontWeight: "600",
    color: "#374151",
    fontSize: 18,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBox: {
    margin: 20,
    padding: 20,
    backgroundColor: "white",
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  saveBtn: {
    backgroundColor: "#10b981",
    padding: 10,
    borderRadius: 8,
  },
  saveText: {
    color: "white",
    fontWeight: "600",
  },
  cancelBtn: {
    backgroundColor: "#ef4444",
    padding: 10,
    borderRadius: 8,
  },
  cancelText: {
    color: "white",
    fontWeight: "600",
  },
});
