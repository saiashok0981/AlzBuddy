// ===== src/components/Daily/DailyTasks.js =====
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import * as Speech from "expo-speech";
import Header from "../common/Header";

// Optional voice-to-text
let Voice;
try {
  Voice = require("@react-native-voice/voice").default;
} catch {
  Voice = null;
}

// ✅ Notification handler setup
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const DailyTasks = ({ route, navigation }) => {
  const { date } = route.params;
  const STORAGE_KEY = "daily_tasks";
  const UNFINISHED_REMINDERS_KEY = "unfinished_reminders";
  const CAREGIVER_ADDED_TASKS_KEY = "caregiver_added_tasks";

  const [task, setTask] = useState("");
  const [description, setDescription] = useState("");
  const [time, setTime] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    loadTasks();
    requestNotificationPermission();
    scheduleNightNotification();

    if (Voice) {
      Voice.onSpeechResults = (event) => {
        if (event.value && event.value.length > 0) {
          setTask(event.value[0]);
        }
      };
    }

    return () => {
      if (Voice) {
        Voice.destroy().then(Voice.removeAllListeners);
      }
    };
  }, []);

  const requestNotificationPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Notifications Disabled",
        "Please enable notifications to get task reminders."
      );
    }
  };

  const loadTasks = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const allTasks = JSON.parse(stored);
        setTasks(allTasks[date] || []);
      }

      // Also load caregiver-added tasks for this date
      const caregiverStored = await AsyncStorage.getItem(
        CAREGIVER_ADDED_TASKS_KEY
      );
      if (caregiverStored) {
        const allCaregiverTasks = JSON.parse(caregiverStored);
        const todaysCaregiverTasks = allCaregiverTasks.filter(
          (task) => task.date === date
        );
        
        // Merge caregiver tasks with regular tasks
        if (todaysCaregiverTasks.length > 0) {
          const stored2 = await AsyncStorage.getItem(STORAGE_KEY);
          const allTasks2 = stored2 ? JSON.parse(stored2) : {};
          const currentTasks = allTasks2[date] || [];
          
          // Add caregiver tasks if not already present
          const mergedTasks = [
            ...currentTasks,
            ...todaysCaregiverTasks.filter(
              (ct) =>
                !currentTasks.some(
                  (t) =>
                    t.text === ct.text &&
                    t.time === ct.time &&
                    t.addedByCaregiver
                )
            ),
          ];
          
          setTasks(mergedTasks);
        }
      }
    } catch (e) {
      console.error("Failed to load tasks", e);
    }
  };

  const saveTasks = async (updatedTasks) => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const allTasks = stored ? JSON.parse(stored) : {};
      allTasks[date] = updatedTasks;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(allTasks));
      setTasks(updatedTasks);
    } catch (e) {
      console.error("Failed to save tasks", e);
    }
  };

  const scheduleNightNotification = async () => {
    // Schedule notification for 12:00 AM (00:00) every day
    const trigger = {
      hour: 0,
      minute: 0,
      repeats: true,
    };

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Daily Task Summary",
        body: "Check unfinished tasks from today",
        data: { type: "night_summary" },
      },
      trigger,
    });
  };

  const scheduleReminderNotifications = async (taskItem, reminderCount = 1) => {
    if (!taskItem.time) return [];

    const [hours, minutes] = taskItem.time.split(":").map(Number);
    const reminderIds = [];

    // Schedule 3 reminders, each 5 minutes apart
    for (let i = 0; i < 3; i++) {
      const reminderTime = new Date();
      reminderTime.setHours(hours, minutes + (i * 5), 0);

      if (reminderTime < new Date()) {
        reminderTime.setDate(reminderTime.getDate() + 1);
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Task Reminder",
          body: `⏰ You haven't finished: ${taskItem.text}. (Reminder ${i + 1}/3)`,
          data: {
            taskText: taskItem.text,
            taskDescription: taskItem.description,
            reminderNumber: i + 1,
          },
        },
        trigger: reminderTime,
      });

      reminderIds.push(id);
    }

    return reminderIds;
  };

  const scheduleNotification = async (taskItem) => {
    if (!taskItem.time) return null;

    const [hours, minutes] = taskItem.time.split(":").map(Number);
    const now = new Date();
    const trigger = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes,
      0
    );
    if (trigger < now) trigger.setDate(trigger.getDate() + 1);

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Task Reminder",
        body: taskItem.description
          ? `${taskItem.text}: ${taskItem.description}`
          : taskItem.text,
        data: {
          taskText: taskItem.text,
          taskDescription: taskItem.description,
        },
      },
      trigger,
    });
    return id;
  };

  const addOrUpdateTask = async () => {
    if (!task.trim() || !time) return;

    const formattedTime = `${time.getHours()}:${time
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;
    const newTask = {
      text: task,
      description,
      time: formattedTime,
      done: false,
      notificationId: "",
      reminderNotificationIds: [],
    };

    if (editingIndex !== null) {
      const updatedTasks = [...tasks];
      updatedTasks[editingIndex] = {
        ...updatedTasks[editingIndex],
        text: task,
        description,
        time: formattedTime,
      };
      saveTasks(updatedTasks);
      setEditingIndex(null);
    } else {
      newTask.notificationId = await scheduleNotification(newTask);
      saveTasks([...tasks, newTask]);
    }

    setTask("");
    setDescription("");
    setTime(null);
  };

  const editTask = (index) => {
    const t = tasks[index];
    setEditingIndex(index);
    setTask(t.text);
    setDescription(t.description);
    const [hours, minutes] = t.time.split(":").map(Number);
    const d = new Date();
    d.setHours(hours, minutes);
    setTime(d);
  };

  const saveUnfinishedTask = async (taskItem) => {
    try {
      const stored = await AsyncStorage.getItem(UNFINISHED_REMINDERS_KEY);
      const unfinishedTasks = stored ? JSON.parse(stored) : [];

      // Check if task already exists (avoid duplicates)
      const exists = unfinishedTasks.some(
        (t) => t.text === taskItem.text && t.dateNotMarked === date
      );

      if (!exists) {
        const unfinishedTask = {
          ...taskItem,
          dateNotMarked: date,
          timestamp: new Date().toISOString(),
        };

        unfinishedTasks.push(unfinishedTask);
        await AsyncStorage.setItem(
          UNFINISHED_REMINDERS_KEY,
          JSON.stringify(unfinishedTasks)
        );
      }
    } catch (e) {
      console.error("Failed to save unfinished task", e);
    }
  };

  const saveCompletedTask = async (taskItem) => {
    try {
      const stored = await AsyncStorage.getItem("completed_tasks");
      const completedTasks = stored ? JSON.parse(stored) : [];

      const completedTask = {
        ...taskItem,
        date: date,
        completedBy: "patient",
        completedAt: new Date().toISOString(),
      };

      completedTasks.push(completedTask);
      await AsyncStorage.setItem("completed_tasks", JSON.stringify(completedTasks));
    } catch (e) {
      console.error("Failed to save completed task", e);
    }
  };

  const toggleTask = async (index) => {
    const updatedTasks = [...tasks];
    const taskItem = updatedTasks[index];

    updatedTasks[index].done = !updatedTasks[index].done;

    if (updatedTasks[index].done && updatedTasks[index].notificationId) {
      // Task marked as DONE
      await Notifications.cancelScheduledNotificationAsync(
        updatedTasks[index].notificationId
      );

      // Cancel reminder notifications if any
      if (
        updatedTasks[index].reminderNotificationIds &&
        updatedTasks[index].reminderNotificationIds.length > 0
      ) {
        for (const reminderId of updatedTasks[index].reminderNotificationIds) {
          await Notifications.cancelScheduledNotificationAsync(reminderId);
        }
      }

      // Save to completed tasks for caregiver to see
      await saveCompletedTask(taskItem);

      // Remove from unfinished tasks if it was there
      try {
        const unfinishedStored = await AsyncStorage.getItem(
          UNFINISHED_REMINDERS_KEY
        );
        if (unfinishedStored) {
          const allUnfinished = JSON.parse(unfinishedStored);
          const filtered = allUnfinished.filter(
            (t) =>
              !(
                t.text === taskItem.text &&
                t.dateNotMarked === date
              )
          );
          await AsyncStorage.setItem(
            UNFINISHED_REMINDERS_KEY,
            JSON.stringify(filtered)
          );
        }
      } catch (e) {
        console.error("Failed to remove from unfinished", e);
      }
    } else if (!updatedTasks[index].done) {
      // Task marked as INCOMPLETE, schedule reminder notifications
      const reminderIds = await scheduleReminderNotifications(taskItem);
      updatedTasks[index].reminderNotificationIds = reminderIds;

      // Save this task to unfinished tasks for caregiver
      await saveUnfinishedTask(taskItem);
    }

    saveTasks(updatedTasks);
  };

  const generateSummary = () => {
    if (tasks.length === 0) return "No tasks available.";

    const doneTasks = tasks.filter((t) => t.done).map((t) => t.text);
    const pendingTasks = tasks.filter((t) => !t.done).map((t) => t.text);

    let summary = `Summary for ${date}: `;
    if (doneTasks.length > 0)
      summary += `Completed ${doneTasks.length} task(s): ${doneTasks.join(", ")}. `;
    if (pendingTasks.length > 0)
      summary += `Pending ${pendingTasks.length} task(s): ${pendingTasks.join(", ")}.`;

    return summary;
  };

  const speakSummary = () => {
    const text = generateSummary();
    Speech.speak(text);
  };

  const startListening = async () => {
    if (!Voice) {
      Alert.alert(
        "Voice not available",
        "Install @react-native-voice/voice and build a dev client to use this feature."
      );
      return;
    }
    setListening(true);
    await Voice.start("en-US");
  };

  const stopListening = async () => {
    if (Voice) await Voice.stop();
    setListening(false);
  };

  const deleteTask = async (index) => {
    const taskToDelete = tasks[index];

    // Cancel notifications
    if (taskToDelete.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(
        taskToDelete.notificationId
      );
    }

    if (
      taskToDelete.reminderNotificationIds &&
      taskToDelete.reminderNotificationIds.length > 0
    ) {
      for (const reminderId of taskToDelete.reminderNotificationIds) {
        await Notifications.cancelScheduledNotificationAsync(reminderId);
      }
    }

    const updatedTasks = tasks.filter((_, i) => i !== index);
    saveTasks(updatedTasks);
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.taskItem}>
      <TouchableOpacity onPress={() => toggleTask(index)} style={{ flex: 1 }}>
        <Text style={[styles.taskText, item.done && styles.doneText]}>
          {item.done ? "✅ " : "⬜ "} {item.text}{" "}
          {item.time && <Text style={styles.timeText}>({item.time})</Text>}
          {item.addedByCaregiver && (
            <Text style={styles.caregiverBadge}> [Added by Caregiver]</Text>
          )}
        </Text>
        {item.description ? (
          <Text style={styles.descText}>{item.description}</Text>
        ) : null}
      </TouchableOpacity>
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={() => editTask(index)} style={styles.editBtn}>
          <Text style={{ color: "#fff", fontSize: 12 }}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() =>
            Alert.alert(
              "Delete Task",
              "Are you sure?",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => deleteTask(index),
                },
              ]
            )
          }
          style={[styles.editBtn, { backgroundColor: "#ef4444", marginLeft: 8 }]}
        >
          <Text style={{ color: "#fff", fontSize: 12 }}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title={`Tasks for ${date}`} onBack={() => navigation.goBack()} />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Task..."
          value={task}
          onChangeText={setTask}
        />
        <TextInput
          style={styles.input}
          placeholder="Description (optional)"
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity
          style={styles.timeButton}
          onPress={() => setShowPicker(true)}
        >
          <Text style={styles.timeButtonText}>
            {time
              ? `${time.getHours()}:${time.getMinutes().toString().padStart(2, "0")}`
              : "Set Time"}
          </Text>
        </TouchableOpacity>

        {Voice && (
          <TouchableOpacity
            style={[styles.voiceButton, listening && { backgroundColor: "#dc2626" }]}
            onPress={listening ? stopListening : startListening}
          >
            <Text style={styles.voiceButtonText}>
              {listening ? "Stop Listening" : "🎤 Speak Task"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.addButton} onPress={addOrUpdateTask}>
          <Text style={styles.addText}>
            {editingIndex !== null ? "Update Task" : "Add"}
          </Text>
        </TouchableOpacity>
      </View>

      {showPicker && (
        <DateTimePicker
          value={time || new Date()}
          mode="time"
          is24Hour={true}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, selectedTime) => {
            setShowPicker(false);
            if (selectedTime) setTime(selectedTime);
          }}
        />
      )}

      <FlatList
        data={tasks}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderItem}
        style={{ marginTop: 20 }}
      />

      <TouchableOpacity
        style={styles.summaryButton}
        onPress={() => setSummaryVisible(true)}
      >
        <Text style={styles.summaryText}>📖 Summarise</Text>
      </TouchableOpacity>

      <Modal
        visible={summaryVisible}
        animationType="slide"
        onRequestClose={() => setSummaryVisible(false)}
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Summary</Text>
          <ScrollView>
            <Text style={styles.modalText}>{generateSummary()}</Text>
          </ScrollView>
          <TouchableOpacity style={styles.speakButton} onPress={speakSummary}>
            <Text style={styles.speakText}>🔊 Read Aloud</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSummaryVisible(false)}
          >
            <Text style={{ color: "#fff" }}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  inputContainer: { marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  addButton: {
    backgroundColor: "#4f46e5",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  addText: { color: "#fff", fontWeight: "bold" },
  timeButton: {
    backgroundColor: "#e0e7ff",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  timeButtonText: { color: "#1e3a8a" },
  taskItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  taskText: { fontSize: 16 },
  doneText: { textDecorationLine: "line-through", color: "gray" },
  timeText: { fontSize: 14, color: "#555" },
  descText: { fontSize: 14, color: "#888", marginLeft: 24 },
  editBtn: {
    backgroundColor: "#2563eb",
    padding: 6,
    borderRadius: 6,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 4,
  },
  summaryButton: {
    backgroundColor: "#10b981",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  summaryText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  modalContainer: { flex: 1, padding: 20, backgroundColor: "#fff" },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  modalText: { fontSize: 16, color: "#333" },
  speakButton: {
    backgroundColor: "#f59e0b",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 10,
  },
  speakText: { color: "#fff", fontSize: 16 },
  closeButton: {
    backgroundColor: "#ef4444",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  voiceButton: {
    backgroundColor: "#34d399",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  voiceButtonText: { color: "#fff", fontWeight: "bold" },
  caregiverBadge: {
    fontSize: 12,
    color: "#2196F3",
    fontStyle: "italic",
    fontWeight: "bold",
  },
});
export default DailyTasks;