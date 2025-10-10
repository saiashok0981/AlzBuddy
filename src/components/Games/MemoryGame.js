// ===== src/components/Games/MemoryGame.js =====
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const COLORS = [
  "#f87171",
  "#34d399",
  "#60a5fa",
  "#fbbf24",
  "#a78bfa",
  "#f472b6",
];

export default function MemoryGame() {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [bestTime, setBestTime] = useState(null);
  const [gameStarted, setGameStarted] = useState(false); // ✅ track if game started

  const intervalRef = useRef(null);

  useEffect(() => {
    loadBestTime();
  }, []);

  // Timer logic
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const startNewGame = () => {
    const shuffled = [...COLORS, ...COLORS]
      .sort(() => Math.random() - 0.5)
      .map((color, index) => ({ id: index, color }));

    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setTimer(0);
    setIsRunning(true);
    setGameStarted(true); // ✅ show the board
  };

  const loadBestTime = async () => {
    try {
      const storedTime = await AsyncStorage.getItem("bestTime");
      if (storedTime) {
        setBestTime(parseInt(storedTime, 10));
      }
    } catch (err) {
      console.error("Error loading best time:", err);
    }
  };

  const saveBestTime = async (newTime) => {
    try {
      await AsyncStorage.setItem("bestTime", newTime.toString());
      setBestTime(newTime);
    } catch (err) {
      console.error("Error saving best time:", err);
    }
  };

  const handleFlip = (id) => {
    if (!isRunning) return; // ✅ block if not started
    if (flipped.length === 2 || flipped.includes(id)) return;

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      if (cards[first].color === cards[second].color) {
        setMatched([...matched, cards[first].color]);
        if (matched.length + 1 === COLORS.length) {
          setIsRunning(false);
          clearInterval(intervalRef.current);
          checkCompletion(timer);
        }
      }
      setTimeout(() => setFlipped([]), 1000);
    }
  };

  const checkCompletion = (timeTaken) => {
    if (bestTime === null || timeTaken < bestTime) {
      const improvement =
        bestTime !== null ? bestTime - timeTaken : null;
      saveBestTime(timeTaken);

      Alert.alert(
        "🎉 Congratulations!",
        bestTime
          ? `You finished in ${timeTaken}s!\nYou improved by ${improvement}s! 🚀`
          : `You finished in ${timeTaken}s!\nThat's your first record!`
      );
    } else {
      Alert.alert(
        "Good Try!",
        `You finished in ${timeTaken}s.\nBest time is still ${bestTime}s.\nKeep going, you’ll get faster! 💪`
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧠 Memory Game</Text>

      {!gameStarted ? (
        // ✅ Show Start Button Before Game
        <TouchableOpacity style={styles.startBtn} onPress={startNewGame}>
          <Text style={styles.startText}>▶ Start Game</Text>
        </TouchableOpacity>
      ) : (
        <>
          <Text style={styles.timer}>⏱ Time: {timer}s</Text>
          {bestTime !== null && (
            <Text style={styles.best}>🏆 Best Time: {bestTime}s</Text>
          )}

          <View style={styles.grid}>
            {cards.map((card, index) => {
              const isFlipped =
                flipped.includes(index) || matched.includes(card.color);
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.card,
                    isFlipped
                      ? { backgroundColor: card.color }
                      : styles.hidden,
                  ]}
                  onPress={() => handleFlip(index)}
                >
                  {!isFlipped && <Text style={styles.question}>?</Text>}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.restartBtn} onPress={startNewGame}>
            <Text style={styles.restartText}>🔄 Restart Game</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ecfccb",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#1f2937",
  },
  timer: {
    fontSize: 18,
    marginBottom: 5,
    color: "#374151",
  },
  best: {
    fontSize: 16,
    marginBottom: 20,
    color: "#059669",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  card: {
    width: 70,
    height: 70,
    margin: 8,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  hidden: {
    backgroundColor: "#9ca3af",
  },
  question: {
    fontSize: 20,
    color: "white",
    fontWeight: "bold",
  },
  startBtn: {
    marginTop: 50,
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 8,
  },
  startText: {
    fontSize: 18,
    color: "white",
    fontWeight: "bold",
  },
  restartBtn: {
    marginTop: 20,
    backgroundColor: "#34d399",
    padding: 12,
    borderRadius: 8,
  },
  restartText: {
    fontSize: 16,
    color: "white",
    fontWeight: "bold",
  },
});
