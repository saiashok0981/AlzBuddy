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
  const [pairs, setPairs] = useState([]);
  const [selected, setSelected] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newImage, setNewImage] = useState(null);
  const [newName, setNewName] = useState("");
  const [gameStarted, setGameStarted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [scoresVisible, setScoresVisible] = useState(false);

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

  // ---- Save game performance ----
  const saveGamePerformance = async () => {
    try {
      const performanceStored = await AsyncStorage.getItem("matchingGameScores");
      const allScores = performanceStored ? JSON.parse(performanceStored) : [];

      const gameScore = {
        id: Date.now(),
        date: new Date().toISOString().split("T")[0],
        time: new Date().toISOString(),
        totalPeople: items.length,
        attempts: attempts,
        timePerPerson: attempts > 0 ? (attempts / items.length).toFixed(2) : 0,
      };

      allScores.push(gameScore);
      await AsyncStorage.setItem("matchingGameScores", JSON.stringify(allScores));
    } catch (e) {
      console.error("Failed to save game performance", e);
    }
  };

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
      setModalVisible(true);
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

  const startGame = () => {
    if (items.length === 0) {
      Alert.alert("No Items", "Please add at least one person to play!");
      return;
    }
    setGameStarted(true);
    setAttempts(0);
    setPairs([]);
    setSelected([]);
  };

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
            setGameStarted(false);
            setAttempts(0);
          } catch (error) {
            console.error("Error resetting:", error);
          }
        },
      },
    ]);
  };

  // Shuffle and prepare two lists
  const shuffledImages = [...items].sort(() => Math.random() - 0.5);
  const shuffledNames = [...items].sort(() => Math.random() - 0.5);

  const handleSelect = (type, id) => {
    const newSelected = [...selected, { type, id }];
    setSelected(newSelected);
    setAttempts(attempts + 1);

    if (newSelected.length === 2) {
      const [first, second] = newSelected;
      if (first.type !== second.type) {
        const firstItem = items.find((i) => i.id === first.id);
        const secondItem = items.find((i) => i.id === second.id);

        if (firstItem.id === secondItem.id && !pairs.includes(firstItem.id)) {
          setPairs([...pairs, firstItem.id]);
          Alert.alert("Matched!", `${firstItem.name} matched!`);

          // Check if game is complete
          if (pairs.length + 1 === items.length) {
            setTimeout(() => {
              Alert.alert(
                "Game Complete!",
                `You completed it in ${attempts + 1} attempts!`,
                [
                  {
                    text: "Play Again",
                    onPress: () => startGame(),
                  },
                  {
                    text: "Exit",
                    onPress: async () => {
                      await saveGamePerformance();
                      setGameStarted(false);
                      setAttempts(0);
                      setPairs([]);
                    },
                  },
                ]
              );
            }, 500);
          }
        }
      }
      setTimeout(() => setSelected([]), 1000);
    }
  };

  if (gameStarted) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.gameHeader}>
          <Text style={styles.gameTitle}>Matching Game</Text>
          <Text style={styles.attempts}>Attempts: {attempts}</Text>
          <Text style={styles.progress}>
            Matched: {pairs.length}/{items.length}
          </Text>
        </View>

        <View style={styles.matchingContainer}>
          {/* Image Cards */}
          <View style={styles.column}>
            <Text style={styles.subtitle}>Images</Text>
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
                disabled={pairs.includes(item.id)}
              >
                <Image source={{ uri: item.uri }} style={styles.image} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Name Cards */}
          <View style={styles.column}>
            <Text style={styles.subtitle}>Names</Text>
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
                disabled={pairs.includes(item.id)}
              >
                <Text style={styles.name}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={styles.exitGameBtn}
          onPress={async () => {
            await saveGamePerformance();
            setGameStarted(false);
            setAttempts(0);
            setPairs([]);
          }}
        >
          <Text style={styles.exitGameText}>Exit Game</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Matching Game</Text>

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

      {/* People List */}
      {items.length > 0 && (
        <View style={styles.peopleSection}>
          <Text style={styles.sectionTitle}>People Added ({items.length})</Text>
          <View style={styles.peopleGrid}>
            {items.map((item) => (
              <View key={item.id} style={styles.personCard}>
                <Image
                  source={{ uri: item.uri }}
                  style={styles.personImage}
                />
                <Text style={styles.personName}>{item.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <TouchableOpacity
        style={styles.startBtn}
        onPress={startGame}
        disabled={items.length === 0}
      >
        <Text style={styles.startText}>Start Game</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.scoresBtn}
        onPress={() => setScoresVisible(true)}
      >
        <Text style={styles.scoresBtnText}>See Memory Progress</Text>
      </TouchableOpacity>

      {/* Scores Modal */}
      <Modal
        visible={scoresVisible}
        animationType="slide"
        onRequestClose={() => setScoresVisible(false)}
      >
        <View style={{ flex: 1 }}>
          <View style={styles.scoresHeader}>
            <TouchableOpacity onPress={() => setScoresVisible(false)}>
              <Text style={styles.closeScores}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.scoresTitle}>Memory Progress</Text>
          </View>
          
          <ScrollView style={styles.scoresContainer}>
            <ScoresContent />
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

// Separate component to load and display scores
function ScoresContent() {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    const loadScores = async () => {
      try {
        const stored = await AsyncStorage.getItem("matchingGameScores");
        if (stored) {
          const allScores = JSON.parse(stored);
          setScores(allScores.sort((a, b) => new Date(b.time) - new Date(a.time)));
        }
      } catch (e) {
        console.error("Failed to load scores", e);
      }
    };
    loadScores();
  }, []);

  if (scores.length === 0) {
    return (
      <View style={styles.emptyScores}>
        <Text style={styles.emptyScoresText}>No games played yet</Text>
      </View>
    );
  }

  const latestScore = scores[0];
  const oldestScore = scores[scores.length - 1];
  const improvementPercent =
    ((oldestScore.attempts - latestScore.attempts) /
      oldestScore.attempts) *
    100;

  return (
    <View style={styles.scoresContent}>
      <View style={styles.improvementCard}>
        <Text style={styles.improvementTitle}>Overall Improvement</Text>
        <Text style={styles.improvementPercent}>
          {improvementPercent > 0 ? "↓" : "↑"} {Math.abs(improvementPercent).toFixed(1)}%
        </Text>
        <Text style={styles.improvementText}>
          {improvementPercent > 0
            ? "Fewer attempts needed!"
            : "Keep practicing!"}
        </Text>
      </View>

      <View style={styles.statsCompare}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>First Game</Text>
          <Text style={styles.statValue}>{oldestScore.attempts}</Text>
          <Text style={styles.statSubtext}>attempts</Text>
          <Text style={styles.statDate}>{oldestScore.date}</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Latest Game</Text>
          <Text style={styles.statValue}>{latestScore.attempts}</Text>
          <Text style={styles.statSubtext}>attempts</Text>
          <Text style={styles.statDate}>{latestScore.date}</Text>
        </View>
      </View>

      <View style={styles.scoresHistory}>
        <Text style={styles.historyTitle}>Game History</Text>
        {scores.map((score, index) => (
          <View key={score.id} style={styles.scoreItem}>
            <View style={styles.scoreItemLeft}>
              <Text style={styles.scoreIndex}>Game {scores.length - index}</Text>
              <Text style={styles.scoreDate}>{score.date}</Text>
            </View>
            <View style={styles.scoreItemRight}>
              <Text style={styles.scoreAttempts}>{score.attempts} tries</Text>
              <Text style={styles.scorePerPerson}>
                {score.timePerPerson} per person
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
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
  gameHeader: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    width: "100%",
    alignItems: "center",
  },
  gameTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  attempts: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2563eb",
  },
  progress: {
    fontSize: 16,
    color: "#666",
    marginTop: 5,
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
  peopleSection: {
    marginVertical: 20,
    width: "100%",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  peopleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
  },
  personCard: {
    width: "48%",
    marginBottom: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 8,
    alignItems: "center",
  },
  personImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginBottom: 5,
  },
  personName: {
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
    color: "#333",
  },
  startBtn: {
    backgroundColor: "#10b981",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginVertical: 15,
  },
  startText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  scoresBtn: {
    backgroundColor: "#6366f1",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginVertical: 10,
  },
  scoresBtnText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  exitGameBtn: {
    backgroundColor: "#f59e0b",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginTop: 20,
  },
  exitGameText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  scoresContainer: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scoresHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  closeScores: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#666",
  },
  scoresTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    textAlign: "center",
  },
  scoresContent: {
    padding: 20,
  },
  improvementCard: {
    backgroundColor: "#d1fae5",
    borderLeftWidth: 4,
    borderLeftColor: "#10b981",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: "center",
  },
  improvementTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#065f46",
    marginBottom: 10,
  },
  improvementPercent: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#059669",
  },
  improvementText: {
    fontSize: 14,
    color: "#047857",
    marginTop: 5,
  },
  statsCompare: {
    flexDirection: "row",
    gap: 15,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    elevation: 2,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2563eb",
  },
  statSubtext: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  statDate: {
    fontSize: 11,
    color: "#aaa",
    marginTop: 8,
  },
  scoresHistory: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  scoreItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  scoreItemLeft: {
    flex: 1,
  },
  scoreIndex: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  scoreDate: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  scoreItemRight: {
    alignItems: "flex-end",
  },
  scoreAttempts: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2563eb",
  },
  scorePerPerson: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  emptyScores: {
    paddingVertical: 60,
    alignItems: "center",
  },
  emptyScoresText: {
    fontSize: 16,
    color: "#999",
  },
});