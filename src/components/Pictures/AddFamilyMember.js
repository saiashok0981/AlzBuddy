import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  FlatList,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Header from "../common/Header";

const STORAGE_KEY = "family_pictures";

const AddFamilyMember = ({ navigation }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUri, setImageUri] = useState(null);
  const [pictures, setPictures] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    loadPictures();
  }, []);

  const loadPictures = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setPictures(JSON.parse(stored));
    } catch (error) {
      console.error("Error loading pictures:", error);
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const savePicture = async () => {
    if (!name || !description || !imageUri) {
      Alert.alert("Please fill all fields and select an image.");
      return;
    }

    try {
      let updatedPictures = [...pictures];

      if (editingIndex !== null) {
        updatedPictures[editingIndex] = { name, description, imageUri };
        setEditingIndex(null);
      } else {
        updatedPictures.push({ name, description, imageUri });
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPictures));
      setPictures(updatedPictures);

      setName("");
      setDescription("");
      setImageUri(null);

      Alert.alert("Saved successfully!");
    } catch (error) {
      console.error("Error saving picture:", error);
    }
  };

  const deletePicture = async (index) => {
    Alert.alert("Delete", "Are you sure you want to delete this member?", [
      { text: "Cancel" },
      {
        text: "Delete",
        onPress: async () => {
          let updatedPictures = [...pictures];
          updatedPictures.splice(index, 1);
          setPictures(updatedPictures);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPictures));
        },
      },
    ]);
  };

  const editPicture = (index) => {
    const member = pictures[index];
    setName(member.name);
    setDescription(member.description);
    setImageUri(member.imageUri);
    setEditingIndex(index);
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.memberItem}>
      <Image source={{ uri: item.imageUri }} style={styles.memberImage} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={{ fontWeight: "bold" }}>{item.name}</Text>
        <Text>{item.description}</Text>
      </View>
      <TouchableOpacity style={styles.editButton} onPress={() => editPicture(index)}>
        <Text>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteButton} onPress={() => deletePicture(index)}>
        <Text>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title="Add Family Member" onBack={() => navigation.goBack()} />

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.image} /> : <Text>Select Image</Text>}
      </TouchableOpacity>

      <TextInput placeholder="Name" style={styles.input} value={name} onChangeText={setName} />
      <TextInput placeholder="Description" style={styles.input} value={description} onChangeText={setDescription} />

      <TouchableOpacity style={styles.saveButton} onPress={savePicture}>
        <Text style={styles.saveText}>{editingIndex !== null ? "Update" : "Save"}</Text>
      </TouchableOpacity>

      <FlatList
        data={pictures}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderItem}
        style={{ marginTop: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  imagePicker: {
    width: "100%",
    height: 200,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    marginBottom: 16,
  },
  image: { width: "100%", height: "100%", borderRadius: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
  },
  saveButton: {
    backgroundColor: "#4f46e5",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 10,
  },
  saveText: { color: "white", fontWeight: "bold" },
  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
  },
  memberImage: { width: 60, height: 60, borderRadius: 8 },
  editButton: {
    padding: 6,
    backgroundColor: "#facc15",
    borderRadius: 6,
    marginLeft: 5,
  },
  deleteButton: {
    padding: 6,
    backgroundColor: "#ef4444",
    borderRadius: 6,
    marginLeft: 5,
  },
});

export default AddFamilyMember;
