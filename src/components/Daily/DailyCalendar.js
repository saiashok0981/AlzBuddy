// ===== src/components/Daily/DailyCalendar.js =====
import React from "react";
import { View, StyleSheet } from "react-native";
import { Calendar } from "react-native-calendars";

const DailyCalendar = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Calendar
        // Called when a day is pressed
        onDayPress={(day) => {
          navigation.navigate("DailyTasks", { date: day.dateString });
        }}
        // Optional: Mark today's date
        markedDates={{
          [new Date().toISOString().split("T")[0]]: { selected: true, selectedColor: "#4f46e5" },
        }}
        theme={{
          todayTextColor: "#4f46e5",
          arrowColor: "#4f46e5",
        }}
        // Enable horizontal scrolling (month view)
        horizontal
        pagingEnabled
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
});

export default DailyCalendar;
