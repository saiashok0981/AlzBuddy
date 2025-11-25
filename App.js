// ===== App.js =====
import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AppProvider } from "./src/context/AppContext";
import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";

// Screens - Patient
import RoleSelection from "./src/pages/RoleSelection";
import MainMenu from "./src/pages/MainMenu";
import EmergencyContact from "./src/pages/EmergencyContact";
import GameMenu from "./src/components/Games/GameMenu";
import MemoryGame from "./src/components/Games/MemoryGame";
import MatchingGame from "./src/components/Games/MatchingGame";
import SoundCategories from "./src/components/Sounds/SoundCategories";
import SoundPlayer from "./src/components/Sounds/SoundPlayer";
import PictureCategories from "./src/components/Pictures/PictureCategories";
import PictureViewer from "./src/components/Pictures/PictureViewer";
import FamilyPictures from "./src/components/Pictures/FamilyPictures";
import AddFamilyMember from "./src/components/Pictures/AddFamilyMember";
import DailyCalendar from "./src/components/Daily/DailyCalendar";
import DailyTasks from "./src/components/Daily/DailyTasks";
import GeoFencing from "./src/pages/GeoFencing";
import ObjectHuntSetup from "./src/caregiver/ObjectHuntSetup";
import ObjectHuntGame from "./src/components/Games/ObjectHuntGame";

// Screens - Caregiver
import CareHome from "./src/caregiver/careHome";
import UnfinishedTasks from "./src/caregiver/UnfinishedTasks";
import GameScores from "./src/caregiver/GameScores";
import LiveLocation from "./src/caregiver/LiveLocation";

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    // Async setup for notifications
    async function setupNotifications() {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        console.log("Notification permissions not granted!");
      }
    }

    setupNotifications();

    // Global notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }, []);

  return (
    <AppProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator initialRouteName="RoleSelection">
          <Stack.Screen
            name="RoleSelection"
            component={RoleSelection}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MainMenu"
            component={MainMenu}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EmergencyContact"
            component={EmergencyContact}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="GameMenu"
            component={GameMenu}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MemoryGame"
            component={MemoryGame}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MatchingGame"
            component={MatchingGame}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SoundCategories"
            component={SoundCategories}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SoundPlayer"
            component={SoundPlayer}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="PictureCategories"
            component={PictureCategories}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="PictureViewer"
            component={PictureViewer}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FamilyPictures"
            component={FamilyPictures}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddFamilyMember"
            component={AddFamilyMember}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DailyCalendar"
            component={DailyCalendar}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DailyTasks"
            component={DailyTasks}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="GeoFencing"
            component={GeoFencing}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CareHome"
            component={CareHome}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UnfinishedTasks"
            component={UnfinishedTasks}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="GameScores"
            component={GameScores}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="LiveLocation"
            component={LiveLocation}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="ObjectHuntSetup" 
            component={ObjectHuntSetup} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="ObjectHuntGame" 
            component={ObjectHuntGame} 
            options={{ headerShown: false }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}