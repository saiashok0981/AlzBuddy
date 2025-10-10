// ===== src/pages/caregiver/GameScores.js =====
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Header from "../components/common/Header";

const GameScores = ({ navigation }) => {
  const [matchingScores, setMatchingScores] = useState([]);
  const [memoryScores, setMemoryScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState("matching");

  useEffect(() => {
    loadGameScores();
  }, []);

  const loadGameScores = async () => {
    try {
      // Load Matching Game Scores
      const matchingStored = await AsyncStorage.getItem("matchingGameScores");
      if (matchingStored) {
        const scores = JSON.parse(matchingStored);
        setMatchingScores(scores.sort((a, b) => new Date(b.time) - new Date(a.time)));
      }

      // Load Memory Game Scores (if available in future)
      const memoryStored = await AsyncStorage.getItem("memoryGameScores");
      if (memoryStored) {
        const scores = JSON.parse(memoryStored);
        setMemoryScores(scores.sort((a, b) => new Date(b.time) - new Date(a.time)));
      }

      setLoading(false);
    } catch (e) {
      console.error("Failed to load game scores", e);
      setLoading(false);
    }
  };

  const getMatchingGameStats = () => {
    if (matchingScores.length === 0) return null;

    const latest = matchingScores[0];
    const oldest = matchingScores[matchingScores.length - 1];
    const avgAttempts =
      matchingScores.reduce((sum, score) => sum + score.attempts, 0) /
      matchingScores.length;

    const improvement =
      ((oldest.attempts - latest.attempts) / oldest.attempts) * 100;

    return {
      latest,
      oldest,
      avgAttempts: avgAttempts.toFixed(2),
      improvement: improvement.toFixed(1),
      totalGames: matchingScores.length,
    };
  };

  const renderMatchingGameStats = () => {
    if (matchingScores.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No Matching Game data yet</Text>
          <Text style={styles.emptySubtext}>
            Patient will see scores after playing
          </Text>
        </View>
      );
    }

    const stats = getMatchingGameStats();

    return (
      <ScrollView style={styles.content}>
        {/* Improvement Overview */}
        <View style={styles.overviewCard}>
          <View style={styles.improvementBanner}>
            <Text style={styles.improvementLabel}>Memory Improvement</Text>
            <View style={styles.improvementStats}>
              <Text style={styles.improvementValue}>
                {stats.improvement > 0 ? "↓" : "↑"}
              </Text>
              <Text style={styles.improvementPercent}>{Math.abs(stats.improvement)}%</Text>
            </View>
            <Text style={styles.improvementMessage}>
              {stats.improvement > 0
                ? "Great improvement! Fewer attempts needed."
                : "Keep practicing! We'll see improvement soon."}
            </Text>
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <View style={[styles.metricBox, styles.metricBox1]}>
            <Text style={styles.metricLabel}>Total Games</Text>
            <Text style={styles.metricValue}>{stats.totalGames}</Text>
          </View>

          <View style={[styles.metricBox, styles.metricBox2]}>
            <Text style={styles.metricLabel}>Average Attempts</Text>
            <Text style={styles.metricValue}>{stats.avgAttempts}</Text>
          </View>

          <View style={[styles.metricBox, styles.metricBox3]}>
            <Text style={styles.metricLabel}>Best Performance</Text>
            <Text style={styles.metricValue}>{stats.latest.attempts}</Text>
            <Text style={styles.metricSubtext}>Latest: {stats.latest.date}</Text>
          </View>

          <View style={[styles.metricBox, styles.metricBox4]}>
            <Text style={styles.metricLabel}>Initial Performance</Text>
            <Text style={styles.metricValue}>{stats.oldest.attempts}</Text>
            <Text style={styles.metricSubtext}>First: {stats.oldest.date}</Text>
          </View>
        </View>

        {/* Comparison Card */}
        <View style={styles.comparisonCard}>
          <Text style={styles.comparisonTitle}>First vs Latest Performance</Text>

          <View style={styles.comparisonRow}>
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>First Game</Text>
              <Text style={styles.comparisonDate}>{stats.oldest.date}</Text>
              <Text style={styles.comparisonStat}>
                <Text style={styles.comparisonStatLabel}>Attempts: </Text>
                <Text style={styles.comparisonStatValue}>
                  {stats.oldest.attempts}
                </Text>
              </Text>
              <Text style={styles.comparisonStat}>
                <Text style={styles.comparisonStatLabel}>People: </Text>
                <Text style={styles.comparisonStatValue}>
                  {stats.oldest.totalPeople}
                </Text>
              </Text>
            </View>

            <View style={styles.arrowContainer}>
              <Text style={styles.arrow}>
                {stats.improvement > 0 ? "✓" : "→"}
              </Text>
            </View>

            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>Latest Game</Text>
              <Text style={styles.comparisonDate}>{stats.latest.date}</Text>
              <Text style={styles.comparisonStat}>
                <Text style={styles.comparisonStatLabel}>Attempts: </Text>
                <Text style={styles.comparisonStatValue}>
                  {stats.latest.attempts}
                </Text>
              </Text>
              <Text style={styles.comparisonStat}>
                <Text style={styles.comparisonStatLabel}>People: </Text>
                <Text style={styles.comparisonStatValue}>
                  {stats.latest.totalPeople}
                </Text>
              </Text>
            </View>
          </View>
        </View>

        {/* Game History */}
        <View style={styles.historyCard}>
          <Text style={styles.historyTitle}>Game History</Text>

          {matchingScores.map((score, index) => (
            <View key={score.id} style={styles.historyItem}>
              <View style={styles.historyItemLeft}>
                <Text style={styles.historyGameNum}>
                  Game {matchingScores.length - index}
                </Text>
                <Text style={styles.historyDate}>{score.date}</Text>
                <Text style={styles.historyTime}>
                  {new Date(score.time).toLocaleTimeString()}
                </Text>
              </View>

              <View style={styles.historyItemRight}>
                <View style={styles.historystat}>
                  <Text style={styles.historyStatLabel}>Attempts</Text>
                  <Text style={styles.historyStatValue}>{score.attempts}</Text>
                </View>

                <View style={styles.historystat}>
                  <Text style={styles.historyStatLabel}>Per Person</Text>
                  <Text style={styles.historyStatValue}>
                    {score.timePerPerson}
                  </Text>
                </View>

                <View style={styles.historystat}>
                  <Text style={styles.historyStatLabel}>People</Text>
                  <Text style={styles.historyStatValue}>
                    {score.totalPeople}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Insights */}
        <View style={styles.insightsCard}>
          <Text style={styles.insightsTitle}>Insights & Observations</Text>

          <View style={styles.insightItem}>
            <Text style={styles.insightIcon}>📊</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightLabel}>Recognition Trend</Text>
              <Text style={styles.insightText}>
                {stats.improvement > 0
                  ? "Patient is recognizing faces faster over time, indicating improved facial recognition memory."
                  : "Patient is still learning. Consistent practice will help improve recognition speed."}
              </Text>
            </View>
          </View>

          <View style={styles.insightItem}>
            <Text style={styles.insightIcon}>💡</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightLabel}>Recommendation</Text>
              <Text style={styles.insightText}>
                {matchingScores.length < 5
                  ? "Continue regular practice sessions to build better patterns."
                  : "Excellent progress! Consider adding more family members for variety."}
              </Text>
            </View>
          </View>

          <View style={styles.insightItem}>
            <Text style={styles.insightIcon}>⏱️</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightLabel}>Efficiency</Text>
              <Text style={styles.insightText}>
                Average of {stats.avgAttempts} attempts per game. Patient needs
                {stats.avgAttempts > 15
                  ? " more practice time."
                  : stats.avgAttempts > 10
                  ? " moderate practice."
                  : " solid understanding!"}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Game Scores" onBack={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading game data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Game Scores" onBack={() => navigation.goBack()} />

      {/* Game Selection Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            selectedGame === "matching" && styles.tabActive,
          ]}
          onPress={() => setSelectedGame("matching")}
        >
          <Text
            style={[
              styles.tabText,
              selectedGame === "matching" && styles.tabTextActive,
            ]}
          >
            🎯 Matching Game
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            selectedGame === "memory" && styles.tabActive,
          ]}
          onPress={() => setSelectedGame("memory")}
          disabled={memoryScores.length === 0}
        >
          <Text
            style={[
              styles.tabText,
              selectedGame === "memory" && styles.tabTextActive,
            ]}
          >
            🧠 Memory Game
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {selectedGame === "matching" ? renderMatchingGameStats() : null}
    </View>
  );
};

export default GameScores;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#999",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: "#4f46e5",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999",
  },
  tabTextActive: {
    color: "#4f46e5",
  },
  content: {
    flex: 1,
    padding: 15,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
  },
  overviewCard: {
    marginBottom: 20,
  },
  improvementBanner: {
    backgroundColor: "#d1fae5",
    borderLeftWidth: 4,
    borderLeftColor: "#10b981",
    padding: 16,
    borderRadius: 10,
  },
  improvementLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#065f46",
  },
  improvementStats: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  improvementValue: {
    fontSize: 24,
    color: "#10b981",
    marginRight: 5,
  },
  improvementPercent: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#059669",
  },
  improvementMessage: {
    fontSize: 13,
    color: "#047857",
    marginTop: 8,
    lineHeight: 18,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  metricBox: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    borderTopWidth: 3,
    elevation: 1,
  },
  metricBox1: {
    borderTopColor: "#3b82f6",
  },
  metricBox2: {
    borderTopColor: "#8b5cf6",
  },
  metricBox3: {
    borderTopColor: "#10b981",
  },
  metricBox4: {
    borderTopColor: "#f59e0b",
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginVertical: 5,
  },
  metricSubtext: {
    fontSize: 11,
    color: "#999",
  },
  comparisonCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
  },
  comparisonTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  comparisonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  comparisonItem: {
    flex: 1,
  },
  arrowContainer: {
    paddingHorizontal: 10,
    paddingVertical: 20,
    alignItems: "center",
  },
  arrow: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#10b981",
  },
  comparisonLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#666",
  },
  comparisonDate: {
    fontSize: 12,
    color: "#999",
    marginBottom: 8,
  },
  comparisonStat: {
    fontSize: 12,
    marginBottom: 4,
  },
  comparisonStatLabel: {
    fontWeight: "600",
    color: "#666",
  },
  comparisonStatValue: {
    fontWeight: "bold",
    color: "#2563eb",
  },
  historyCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  historyItemLeft: {
    flex: 1,
  },
  historyGameNum: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  historyDate: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  historyTime: {
    fontSize: 11,
    color: "#999",
    marginTop: 2,
  },
  historyItemRight: {
    flexDirection: "row",
    gap: 15,
  },
  historystat: {
    alignItems: "center",
  },
  historyStatLabel: {
    fontSize: 11,
    color: "#999",
  },
  historyStatValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginTop: 2,
  },
  insightsCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 30,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  insightItem: {
    flexDirection: "row",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  insightIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  insightText: {
    fontSize: 12,
    color: "#666",
    lineHeight: 18,
  },
});