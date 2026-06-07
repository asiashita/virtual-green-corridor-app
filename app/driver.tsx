import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function DriverScreen() {
  const router = useRouter();
  const { vehicleId } = useLocalSearchParams();

  const [selectedDestination, setSelectedDestination] = useState<any>(null);

  const destinations = [
    {
      name: "SRN Hospital Prayagraj",
      latitude: 25.4305,
      longitude: 81.8406,
      signalId: "signal2",
    },
    {
      name: "Nazareth Hospital Prayagraj",
      latitude: 25.4484,
      longitude: 81.8437,
      signalId: "signal1",
    },
    {
      name: "Phoenix Hospital Prayagraj",
      latitude: 25.4440,
      longitude: 81.8336,
      signalId: "signal3",
    },
    {
      name: "United College of Engineering & Research (UCER)",
      latitude: 25.343227374173495,
      longitude: 81.91110776675869,
      signalId: "signal4",
    },
    {
      name: "United Institute of Technology (UIT) - Main Gate",
      latitude: 25.343272609410725,
      longitude: 81.89754696666178,
      signalId: "signal5",
    },
    {
      name: "United Institute of Technology (UIT) - Campus",
      latitude: 25.343605497571936,
      longitude: 81.89840403700852,
      signalId: "signal5",
    },
    
  ];

  const startNavigation = () => {
    if (!selectedDestination || !vehicleId) return;

    router.push({
      pathname: "/DriverMap",
      params: {
        lat: selectedDestination.latitude.toString(),
        lng: selectedDestination.longitude.toString(),
        name: selectedDestination.name,
        signalId: selectedDestination.signalId,
        vehicleId: vehicleId,
      },
    });
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="navigate" size={22} color="#16A34A" />
          </View>
          <Text style={styles.title}>Route Selection</Text>
          <Text style={styles.caption}>
            Select emergency destination and initiate corridor
          </Text>
        </View>

        {/* Vehicle Info */}
        <Text style={styles.sectionLabel}>ACTIVE VEHICLE</Text>
        <View style={styles.vehicleCard}>
          <View style={styles.statusDot} />
          <Text style={styles.vehicleText}>{vehicleId}</Text>
        </View>

        {/* Destination */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>
          DESTINATION
        </Text>

        <View style={styles.accentWrapper}>
          <View style={styles.card}>
            <Picker
              selectedValue={selectedDestination}
              onValueChange={(itemValue) =>
                setSelectedDestination(itemValue)
              }
            >
              <Picker.Item label="Select Destination" value={null} />
              {destinations.map((place, index) => (
                <Picker.Item
                  key={index}
                  label={place.name}
                  value={place}
                />
              ))}
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            !selectedDestination && styles.disabledButton,
          ]}
          onPress={startNavigation}
          disabled={!selectedDestination}
        >
          <Ionicons name="navigate" size={18} color="#FFFFFF" />
          <Text style={styles.buttonText}>START NAVIGATION</Text>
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
    textAlign: "center",
  },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#64748B",
    marginBottom: 10,
  },

  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 3,
  },

  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#16A34A",
    marginRight: 10,
  },

  vehicleText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },

  accentWrapper: {
    backgroundColor: "#F0FDF4",
    borderRadius: 18,
    padding: 6,
    marginBottom: 24,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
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

  disabledButton: {
    backgroundColor: "#94A3B8",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});