import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../config/firebaseConfig";

export default function VehicleLogin() {
  const { vehicleId: paramVehicleId } = useLocalSearchParams();

  const [vehicleId] = useState(paramVehicleId || "");
  const router = useRouter();

  const handleLogin = async () => {
    const cleanVehicleId = vehicleId
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");

    if (!cleanVehicleId) {
      Alert.alert("Please enter Vehicle ID");
      return;
    }

    const snap = await get(ref(db, `vehicles/${cleanVehicleId}`));

    if (snap.exists()) {
      Alert.alert("Vehicle ID already in use");
      return;
    }

    router.push({
      pathname: "/driver",
      params: { vehicleId: cleanVehicleId },
    });
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="location" size={22} color="#16A34A" />
          </View>
          <Text style={styles.title}>Vehicle Session</Text>
          <Text style={styles.caption}>
            Confirm vehicle identity before activation
          </Text>
        </View>

        <Text style={styles.sectionLabel}>CONFIRM VEHICLE</Text>

        <View style={styles.accentWrapper}>
          <View style={styles.card}>
            <Text style={styles.inputLabel}>VEHICLE ID</Text>

            {/* Disabled Display Box */}
            <View style={styles.displayBox}>
              <Text style={styles.vehicleText}>{vehicleId}</Text>
            </View>

            <Text style={styles.helperText}>
              Vehicle ID cannot be edited on this screen.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleLogin}
        >
          <Ionicons name="navigate" size={18} color="#FFFFFF" />
          <Text style={styles.buttonText}>START VEHICLE</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 20,
    paddingTop: 90,
  },

  backButton: {
    position: "absolute",
    left: 20,
    top: 56,
  },

  header: {
    alignItems: "center",
    marginBottom: 40,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },

  caption: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
    fontWeight: "600",
  },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#64748B",
    marginBottom: 14,
  },

  accentWrapper: {
    backgroundColor: "#F0FDF4",
    borderRadius: 18,
    padding: 6,
    marginBottom: 24,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 3,
  },

  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#64748B",
  },

  displayBox: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
    backgroundColor: "#F8FAFC",
  },

  vehicleText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },

  helperText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 10,
    fontWeight: "600",
  },

  primaryButton: {
    flexDirection: "row",
    backgroundColor: "#16A34A",
    padding: 18,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#16A34A",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    gap: 8,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});