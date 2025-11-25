import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Alert, ActivityIndicator, TouchableOpacity, Platform, Image } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as tf from "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import { decodeJpeg } from "@tensorflow/tfjs-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import * as ImageManipulator from 'expo-image-manipulator';

export default function ObjectHuntGame() {
  const navigation = useNavigation();
  const [permission, requestPermission] = useCameraPermissions();
  const [model, setModel] = useState(null);
  const [huntList, setHuntList] = useState([]);
  const [currentItem, setCurrentItem] = useState(null);
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState("Loading Brain...");
  const [isProcessing, setIsProcessing] = useState(false);
  
  const cameraRef = useRef(null);

  useEffect(() => {
    loadGameData();
    initTensorFlow();
  }, []);

  const loadGameData = async () => {
    try {
      const s = await AsyncStorage.getItem("hunt_streak");
      if (s) setStreak(parseInt(s));

      const list = await AsyncStorage.getItem("scavenger_hunt_list");
      if (list) {
        const parsed = JSON.parse(list);
        setHuntList(parsed);
        const next = parsed.find(i => !i.found);
        setCurrentItem(next || null);
      }
    } catch (e) {
      console.error("Error loading data", e);
    }
  };

  const initTensorFlow = async () => {
    try {
      await tf.ready();
      const loadedModel = await cocoSsd.load();
      setModel(loadedModel);
      setStatus("Ready to Hunt!");
    } catch (err) {
      console.error("TF Error:", err);
      setStatus("Error loading AI");
    }
  };

  const handleScan = async () => {
    if (!cameraRef.current || !model || isProcessing) return;
    
    setIsProcessing(true);
    setStatus("Analyzing...");

    try {
      // 1. Take Picture
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: true,
        skipProcessing: true,
      });

      // 2. Resize (Crucial for speed and memory)
      const manipulated = await ImageManipulator.manipulateAsync(
        photo.uri,
        [{ resize: { width: 300 } }], // Resize to 300px width
        { base64: true, format: ImageManipulator.SaveFormat.JPEG }
      );

      // 3. Convert to Tensor
      const imgBuffer = tf.util.encodeString(manipulated.base64, 'base64').buffer;
      const raw = new Uint8Array(imgBuffer);
      const imageTensor = decodeJpeg(raw);

      // 4. Predict
      const predictions = await model.detect(imageTensor);
      
      // 5. Check Results
      processPredictions(predictions);

      // Cleanup
      tf.dispose(imageTensor);

    } catch (error) {
      console.error("Scan Error:", error);
      setStatus("Scan failed, try again.");
      setIsProcessing(false);
    }
  };

  const processPredictions = (predictions) => {
    // Look for the target object
    const match = predictions.find(
      p => p.class === currentItem.type && p.score > 0.50
    );

    if (match) {
      handleFoundItem();
    } else {
      // If we see something else with high confidence, tell the user
      const topGuess = predictions.length > 0 ? predictions[0] : null;
      if (topGuess && topGuess.score > 0.6) {
        setStatus(`I see a ${topGuess.class}, but I need a ${currentItem.name}.`);
      } else {
        setStatus("I couldn't identify that. Try moving closer.");
      }
      setIsProcessing(false);
    }
  };

  const handleFoundItem = async () => {
    if(!currentItem) return;
    
    const item = currentItem;
    const newStreak = streak + 1;
    setStreak(newStreak);
    await AsyncStorage.setItem("hunt_streak", newStreak.toString());

    const updatedList = huntList.map(i => 
      i.id === item.id ? { ...i, found: true } : i
    );
    await AsyncStorage.setItem("scavenger_hunt_list", JSON.stringify(updatedList));
    setHuntList(updatedList);
    
    setIsProcessing(false);

    Alert.alert(
      "🎉 SUCCESS!",
      `You found the ${item.name}!\n\n🔥 Streak: ${newStreak}`,
      [
        { text: "Find Next Item", onPress: () => findNext(updatedList) },
        { text: "Go Back", onPress: () => navigation.goBack() }
      ]
    );
  };

  const findNext = (list) => {
    const next = list.find(i => !i.found);
    if (next) {
      setCurrentItem(next);
      setStatus("Ready to Hunt!");
    } else {
      Alert.alert("Game Over", "You found everything!");
      navigation.goBack();
    }
  };

  if (!permission || !model) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>{status}</Text>
        {!permission && <Text>Waiting for camera permission...</Text>}
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Camera permission needed</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.permBtn}>
          <Text style={styles.btnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} facing="back">
        
        {/* Header Overlay */}
        <View style={styles.headerOverlay}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.streak}>🔥 {streak}</Text>
        </View>

        {/* Target Card */}
        <View style={styles.targetContainer}>
            {currentItem ? (
              <View style={styles.targetBox}>
                <Text style={styles.targetLabel}>FIND THIS:</Text>
                <Text style={styles.targetName}>{currentItem.name}</Text>
              </View>
            ) : (
              <View style={[styles.targetBox, {backgroundColor: '#dcfce7'}]}>
                <Text style={[styles.targetName, {color: '#166534'}]}>All Items Found!</Text>
              </View>
            )}
        </View>

        {/* Bottom Controls */}
        <View style={styles.footerOverlay}>
          <Text style={styles.statusText}>{status}</Text>
          
          <TouchableOpacity 
            style={[styles.scanBtn, isProcessing && styles.scanBtnDisabled]} 
            onPress={handleScan}
            disabled={isProcessing || !currentItem}
          >
            {isProcessing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.scanBtnText}>📸 SCAN NOW</Text>
            )}
          </TouchableOpacity>
        </View>

      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor:'#f8f9fa' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#4b5563' },
  camera: { flex: 1 },
  
  headerOverlay: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  backBtn: { backgroundColor: 'rgba(0,0,0,0.5)', padding: 8, borderRadius: 8 },
  backText: { color: 'white', fontWeight: 'bold' },
  streak: { fontSize: 24, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 },

  targetContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  targetBox: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  targetLabel: { color: '#6b7280', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  targetName: { color: '#4f46e5', fontSize: 22, fontWeight: 'bold' },

  footerOverlay: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  statusText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: 'hidden',
  },
  scanBtn: {
    backgroundColor: '#4f46e5',
    width: '100%',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  scanBtnDisabled: {
    backgroundColor: '#6366f1',
    opacity: 0.8,
  },
  scanBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  permBtn: { marginTop: 20, backgroundColor: '#2563eb', padding: 12, borderRadius: 8 },
  btnText: { color: 'white', fontWeight: 'bold' },
});