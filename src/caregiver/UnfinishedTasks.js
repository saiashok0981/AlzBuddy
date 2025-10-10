// ===== src/pages/caregiver/UnfinishedTasks.js =====
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import Header from "../components/common/Header";

const UnfinishedTasks = ({ navigation }) => {
  const UNFINISHED_REMINDERS_KEY = "unfinished_reminders";
  const CAREGIVER_ADDED_TASKS_KEY = "caregiver_added_tasks";
  const COMPLETED_TASKS_KEY = "completed_tasks";
  const DAILY_TASKS_KEY = "daily_tasks";

  const [unfinishedTasks, setUnfinishedTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [caregiverTasks, setCaregiverTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskTime, setNewTaskTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    loadTasks();
  }, [selectedDate]);

  const loadTasks = async () => {
    try {
      // Load unfinished tasks for selected date
      const unfinishedStored = await AsyncStorage.getItem(
        UNFINISHED_REMINDERS_KEY
      );
      if (unfinishedStored) {
        const allUnfinished = JSON.parse(unfinishedStored);
        const todayUnfinished = allUnfinished.filter(
          (task) => task.dateNotMarked === selectedDate
        );
        setUnfinishedTasks(todayUnfinished);
      } else {
        setUnfinishedTasks([]);
      }

      // Load completed tasks for selected date
      const completedStored = await AsyncStorage.getItem(COMPLETED_TASKS_KEY);
      if (completedStored) {
        const allCompleted = JSON.parse(completedStored);
        const todayCompleted = allCompleted.filter(
          (task) => task.date === selectedDate
        );
        setCompletedTasks(todayCompleted);
      } else {
        setCompletedTasks([]);
      }

      // Load caregiver added tasks for selected date
      const caregiverStored = await AsyncStorage.getItem(
        CAREGIVER_ADDED_TASKS_KEY
      );
      if (caregiverStored) {
        const allCaregiverTasks = JSON.parse(caregiverStored);
        const todayCaregiverTasks = allCaregiverTasks.filter(
          (task) => task.date === selectedDate
        );
        setCaregiverTasks(todayCaregiverTasks);
      } else {
        setCaregiverTasks([]);
      }
    } catch (e) {
      console.error("Failed to load tasks", e);
    }
  };

  const markTaskAsCompleted = async (task, index) => {
    try {
      // Add to completed tasks
      const completedStored = await AsyncStorage.getItem(COMPLETED_TASKS_KEY);
      const allCompleted = completedStored ? JSON.parse(completedStored) : [];

      const completedTask = {
        ...task,
        date: selectedDate,
        completedBy: "caregiver",
        completedAt: new Date().toISOString(),
      };

      allCompleted.push(completedTask);
      await AsyncStorage.setItem(COMPLETED_TASKS_KEY, JSON.stringify(allCompleted));

      // Remove from unfinished tasks
      const unfinishedStored = await AsyncStorage.getItem(
        UNFINISHED_REMINDERS_KEY
      );
      if (unfinishedStored) {
        const allUnfinished = JSON.parse(unfinishedStored);
        const filtered = allUnfinished.filter(
          (_, idx) => !(idx === index && _.dateNotMarked === selectedDate)
        );
        await AsyncStorage.setItem(
          UNFINISHED_REMINDERS_KEY,
          JSON.stringify(filtered)
        );
      }

      loadTasks();
      Alert.alert("Success", "Task marked as completed!");
    } catch (e) {
      console.error("Failed to mark task as completed", e);
    }
  };

  const scheduleNotificationForTask = async (taskItem) => {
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
          addedByCaregiver: true,
        },
      },
      trigger,
    });
    return id;
  };

  const addNewTask = async () => {
    if (!newTaskText.trim() || !newTaskTime) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      const formattedTime = `${newTaskTime.getHours()}:${newTaskTime
        .getMinutes()
        .toString()
        .padStart(2, "0")}`;

      const newTask = {
        id: Date.now(),
        text: newTaskText,
        description: newTaskDesc,
        time: formattedTime,
        date: selectedDate,
        done: false,
        addedByCaregiver: true,
      };

      // Add to caregiver tasks storage
      const caregiverStored = await AsyncStorage.getItem(
        CAREGIVER_ADDED_TASKS_KEY
      );
      const allCaregiverTasks = caregiverStored
        ? JSON.parse(caregiverStored)
        : [];
      allCaregiverTasks.push(newTask);
      await AsyncStorage.setItem(
        CAREGIVER_ADDED_TASKS_KEY,
        JSON.stringify(allCaregiverTasks)
      );

      // Also add to patient's daily tasks
      const dailyStored = await AsyncStorage.getItem(DAILY_TASKS_KEY);
      const allDailyTasks = dailyStored ? JSON.parse(dailyStored) : {};
      if (!allDailyTasks[selectedDate]) {
        allDailyTasks[selectedDate] = [];
      }

      const notificationId = await scheduleNotificationForTask(newTask);
      allDailyTasks[selectedDate].push({
        ...newTask,
        notificationId,
        reminderNotificationIds: [],
      });

      await AsyncStorage.setItem(DAILY_TASKS_KEY, JSON.stringify(allDailyTasks));

      loadTasks();
      setModalVisible(false);
      setNewTaskText("");
      setNewTaskDesc("");
      setNewTaskTime(new Date());

      Alert.alert(
        "Success",
        "Task added! Patient will receive notification."
      );
    } catch (e) {
      console.error("Failed to add task", e);
      Alert.alert("Error", "Failed to add task");
    }
  };

  const renderUnfinishedTask = ({ item, index }) => (
    <View style={styles.taskCard}>
      <View style={styles.warningBanner}>
        <Text style={styles.warningIcon}>⚠️</Text>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.warningTitle}>Task Not Completed</Text>
          <Text style={styles.warningText}>
            We have given 3 reminders but the patient has not completed this
            task. They might have forgotten or forgotten to update. Please check
            on them.
          </Text>
        </View>
      </View>

      <View style={styles.taskDetails}>
        <Text style={styles.taskTitle}>{item.text}</Text>
        {item.description && (
          <Text style={styles.taskDesc}>{item.description}</Text>
        )}
        <Text style={styles.taskTime}>⏰ {item.time}</Text>
        <Text style={styles.taskDate}>📅 {item.dateNotMarked}</Text>
      </View>

      <TouchableOpacity
        style={styles.markCompleteBtn}
        onPress={() =>
          Alert.alert(
            "Mark as Completed",
            "Mark this task as completed?",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Yes",
                onPress: () => markTaskAsCompleted(item, index),
              },
            ]
          )
        }
      >
        <Text style={styles.btnText}>✓ Mark as Done</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCompletedTask = ({ item }) => (
    <View style={styles.completedCard}>
      <View style={styles.completedHeader}>
        <Text style={styles.completedIcon}>✅</Text>
        <Text style={styles.completedTitle}>{item.text}</Text>
      </View>
      {item.description && (
        <Text style={styles.completedDesc}>{item.description}</Text>
      )}
      <Text style={styles.completedTime}>⏰ {item.time}</Text>
      <Text style={styles.completedBy}>
        Completed by: {item.completedBy === "caregiver" ? "Caregiver" : "Patient"}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header
        title="Patient Activity Monitor"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.dateSelector}>
        <Text style={styles.dateLabel}>Date: {selectedDate}</Text>
        <TouchableOpacity
          style={styles.changeButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() - 1);
            setSelectedDate(newDate.toISOString().split("T")[0]);
          }}
        >
          <Text style={styles.btnText}>← Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.changeButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() + 1);
            setSelectedDate(newDate.toISOString().split("T")[0]);
          }}
        >
          <Text style={styles.btnText}>Next →</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Unfinished Tasks Section */}
        {unfinishedTasks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              ⚠️ Unfinished Tasks ({unfinishedTasks.length})
            </Text>
            <FlatList
              data={unfinishedTasks}
              keyExtractor={(_, index) => `unfinished-${index}`}
              renderItem={renderUnfinishedTask}
              scrollEnabled={false}
            />
          </View>
        )}

        {/* Completed Tasks Section */}
        {completedTasks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              ✅ Completed Tasks ({completedTasks.length})
            </Text>
            <FlatList
              data={completedTasks}
              keyExtractor={(_, index) => `completed-${index}`}
              renderItem={renderCompletedTask}
              scrollEnabled={false}
            />
          </View>
        )}

        {/* Caregiver Added Tasks */}
        {caregiverTasks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              👨‍⚕️ Tasks Added by You ({caregiverTasks.length})
            </Text>
            <FlatList
              data={caregiverTasks}
              keyExtractor={(item) => `caregiver-${item.id}`}
              renderItem={({ item }) => (
                <View style={styles.caregiverTaskCard}>
                  <Text style={styles.taskTitle}>{item.text}</Text>
                  {item.description && (
                    <Text style={styles.taskDesc}>{item.description}</Text>
                  )}
                  <Text style={styles.taskTime}>⏰ {item.time}</Text>
                </View>
              )}
              scrollEnabled={false}
            />
          </View>
        )}

        {unfinishedTasks.length === 0 &&
          completedTasks.length === 0 &&
          caregiverTasks.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No tasks for this date</Text>
            </View>
          )}
      </ScrollView>

      <TouchableOpacity
        style={styles.addTaskButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.addTaskText}>+ Add Task for Patient</Text>
      </TouchableOpacity>

      {/* Add Task Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Task for Patient</Text>
            <Text style={styles.placeholder}></Text>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Task Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter task..."
              value={newTaskText}
              onChangeText={setNewTaskText}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter description (optional)"
              value={newTaskDesc}
              onChangeText={setNewTaskDesc}
            />

            <Text style={styles.label}>Time *</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.timeButtonText}>
                {newTaskTime
                  ? `${newTaskTime.getHours()}:${newTaskTime
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")}`
                  : "Set Time"}
              </Text>
            </TouchableOpacity>

            {showTimePicker && (
              <DateTimePicker
                value={newTaskTime}
                mode="time"
                is24Hour={true}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(_, selectedTime) => {
                  setShowTimePicker(false);
                  if (selectedTime) setNewTaskTime(selectedTime);
                }}
              />
            )}

            <Text style={styles.infoText}>
              📢 The patient will receive a notification at the scheduled time
              for this task.
            </Text>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.modalBtn, styles.cancelBtn]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.btnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtn, styles.submitBtn]}
              onPress={addNewTask}
            >
              <Text style={styles.btnText}>Add Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    gap: 10,
  },
  dateLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  changeButton: {
    backgroundColor: "#4f46e5",
    padding: 8,
    borderRadius: 6,
  },
  content: {
    flex: 1,
    padding: 15,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  warningBanner: {
    backgroundColor: "#fff3cd",
    borderLeftWidth: 4,
    borderLeftColor: "#ffc107",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    flexDirection: "row",
  },
  warningIcon: {
    fontSize: 24,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#856404",
  },
  warningText: {
    fontSize: 13,
    color: "#856404",
    marginTop: 5,
    lineHeight: 18,
  },
  taskCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
  },
  taskDetails: {
    marginVertical: 10,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  taskDesc: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
  taskTime: {
    fontSize: 13,
    color: "#888",
    marginTop: 8,
  },
  taskDate: {
    fontSize: 13,
    color: "#888",
    marginTop: 4,
  },
  markCompleteBtn: {
    backgroundColor: "#10b981",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  completedCard: {
    backgroundColor: "#d4edda",
    borderLeftWidth: 4,
    borderLeftColor: "#10b981",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  completedHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  completedIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  completedTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#155724",
    flex: 1,
  },
  completedDesc: {
    fontSize: 13,
    color: "#155724",
    marginVertical: 5,
  },
  completedTime: {
    fontSize: 13,
    color: "#155724",
    marginTop: 5,
  },
  completedBy: {
    fontSize: 12,
    color: "#155724",
    marginTop: 5,
    fontStyle: "italic",
  },
  caregiverTaskCard: {
    backgroundColor: "#e3f2fd",
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
  addTaskButton: {
    backgroundColor: "#4f46e5",
    marginHorizontal: 15,
    marginVertical: 15,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  addTaskText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    fontSize: 24,
    color: "#666",
  },
  placeholder: {
    width: 24,
  },
  modalContent: {
    flex: 1,
    padding: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginTop: 15,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  timeButton: {
    backgroundColor: "#e0e7ff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  timeButtonText: {
    color: "#1e3a8a",
    fontSize: 14,
    fontWeight: "bold",
  },
  infoText: {
    fontSize: 13,
    color: "#666",
    marginTop: 15,
    lineHeight: 20,
    padding: 12,
    backgroundColor: "#f0f4ff",
    borderRadius: 8,
  },
  modalFooter: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  modalBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#e0e0e0",
  },
  submitBtn: {
    backgroundColor: "#4f46e5",
  },
});

export default UnfinishedTasks;