// src/caregiver/ObjectHuntSetup.js
import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert, StyleSheet, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Header from "../components/common/Header";

// Objects the AI can recognize
const DETECTABLE_OBJECTS = [
  "cup", "bottle", "remote", "cell phone", "book", "laptop", "mouse", "keyboard", 
  "chair", "couch", "potted plant", "bed", "tv", "clock", "vase", "scissors", 
  "teddy bear", "toothbrush", "fork", "knife", "spoon", "bowl", "banana", "apple", 
  "orange", "sandwich", "pizza", "donut", "cake", "backpack", "umbrella", "handbag"
];

export default function ObjectHuntSetup({ navigation }) {
  const [targetObject, setTargetObject] = useState("");
  const [customName, setCustomName] = useState("");
  const [huntList, setHuntList] = useState([]);

  useEffect(() => {
    loadHuntList();
  }, []);

  const loadHuntList = async () => {
    const stored = await AsyncStorage.getItem("scavenger_hunt_list");
    if (stored) setHuntList(JSON.parse(stored));
  };

  const addItem = async () => {
    if (!targetObject || !customName) {
      Alert.alert("Missing Info", "Please select an object type and give it a name.");
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      type: targetObject, 
      name: customName,
      found: false
    };

    const updatedList = [...huntList, newItem];
    setHuntList(updatedList);
    await AsyncStorage.setItem("scavenger_hunt_list", JSON.stringify(updatedList));
    
    setCustomName("");
    setTargetObject("");
    Alert.alert("Success", "Item added to the hunt!");
  };

  const deleteItem = async (id) => {
    const updatedList = huntList.filter(item => item.id !== id);
    setHuntList(updatedList);
    await AsyncStorage.setItem("scavenger_hunt_list", JSON.stringify(updatedList));
  };

  return (
    <View style={styles.container}>
      <Header title="Setup Scavenger Hunt" onBack={() => navigation.goBack()} />
      
      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.label}>1. Select Object Type:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagScroll}>
            {DETECTABLE_OBJECTS.map((item) => (
              <TouchableOpacity 
                key={item}
                style={[styles.tag, targetObject === item && styles.selectedTag]}
                onPress={() => setTargetObject(item)}
              >
                <Text style={[styles.tagText, targetObject === item && styles.selectedTagText]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>2. Name it (for the patient):</Text>
          <TextInput 
            style={styles.input} 
            placeholder="e.g., Your Morning Coffee Cup" 
            value={customName}
            onChangeText={setCustomName}
          />

          <TouchableOpacity style={styles.addButton} onPress={addItem}>
            <Text style={styles.addButtonText}>+ Add to Hunt</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>Current Hunt List</Text>
          {huntList.length === 0 ? (
            <Text style={styles.emptyText}>No items added yet.</Text>
          ) : (
            huntList.map((item) => (
              <View key={item.id} style={styles.listItem}>
                <View>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemType}>Detects: {item.type}</Text>
                </View>
                <TouchableOpacity onPress={() => deleteItem(item.id)} style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  content: { padding: 16 },
  card: { backgroundColor: "white", padding: 20, borderRadius: 12, marginBottom: 20, elevation: 2 },
  label: { fontWeight: "bold", fontSize: 16, marginBottom: 10, color: "#333" },
  tagScroll: { marginBottom: 20 },
  tag: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: "#e5e7eb", borderRadius: 20, marginRight: 8 },
  selectedTag: { backgroundColor: "#2563eb" },
  tagText: { color: "#374151" },
  selectedTagText: { color: "white", fontWeight: "bold" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 20 },
  addButton: { backgroundColor: "#10b981", padding: 16, borderRadius: 8, alignItems: "center" },
  addButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  listTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12, color: "#333" },
  listItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, backgroundColor: "white", marginBottom: 10, borderRadius: 12, elevation: 1 },
  itemName: { fontWeight: "bold", fontSize: 16, color: "#1f2937" },
  itemType: { color: "#6b7280", fontSize: 14 },
  deleteBtn: { backgroundColor: "#fee2e2", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  deleteText: { color: "#dc2626", fontSize: 12, fontWeight: "bold" },
  emptyText: { color: "#999", fontStyle: "italic" }
});