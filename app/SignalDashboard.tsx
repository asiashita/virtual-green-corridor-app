import { Stack, useLocalSearchParams } from "expo-router";
import { onValue, ref, update } from "firebase/database";
import { getDistance } from "geolib";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { db } from "../config/firebaseConfig";

const GREEN_THRESHOLD = 10000;

export default function SignalDashboard() {

  const { signalId } = useLocalSearchParams<{ signalId: string }>();

  const [signalState, setSignalState] = useState("NEUTRAL");
  const [vehiclesList, setVehiclesList] = useState<any[]>([]);

  const signalLocations: any = {
    signal1: "Nazareth Hospital",
    signal2: "SRN Hospital",
    signal3: "Phoenix Hospital",
    signal4: "UCER",
    signal5: "UIT",
  };

  useEffect(() => {

    if (!signalId) return;

    const signalRef = ref(db, `signal/${signalId}`);
    const vehiclesRef = ref(db, "/");
    const signalListener = onValue(signalRef, (signalSnap) => {

      const signalData = signalSnap.val();
      if (!signalData) return;

      onValue(vehiclesRef, async (vehicleSnap) => {

        const vehicles = vehicleSnap.val() || {};

        let updatedList: any[] = [];
        let shouldBeGreen = false;

        const activeVehicles = signalData.activeVehicles || {};

        Object.entries(vehicles).forEach(([id, vehicle]: any) => {

          if (vehicle.currentSignal !== signalId) return;
          if (!vehicle.latitude || !vehicle.longitude) return;
        
          const distance = getDistance(
            {
              latitude: signalData.latitude,
              longitude: signalData.longitude,
            },
            {
              latitude: vehicle.latitude,
              longitude: vehicle.longitude,
            }
          );
        
          console.log("distance:", id, distance);
        
          if (distance <= GREEN_THRESHOLD) {
            shouldBeGreen = true;
          }
        
          updatedList.push({
            id,
            distance,
          });
        
        });

        setVehiclesList(updatedList);

        const newState = shouldBeGreen ? "GREEN" : "NEUTRAL";

        if (signalData.state !== newState) {
          await update(signalRef, { state: newState });
        }

        setSignalState(newState);

      });

    });

    return () => {
      signalListener();
    };

  }, [signalId]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>

        <Text style={styles.title}>
          {String(signalId).toUpperCase()}
        </Text>

        <Text style={styles.subtitle}>
          Near {signalLocations[String(signalId)]}
        </Text>

        <View
          style={[
            styles.stateBox,
            {
              backgroundColor:
                signalState === "GREEN"
                  ? "#16A34A"
                  : "#64748B",
            },
          ]}
        >

          <Text style={styles.stateText}>
            {signalState}
          </Text>

        </View>

        <Text style={styles.section}>
          ACTIVE VEHICLES ({vehiclesList.length})
        </Text>

        <ScrollView style={{ width: "100%" }}>

          {vehiclesList.map((v) => (

            <View key={v.id} style={styles.vehicleRow}>

              <Text style={styles.vehicleId}>
                {v.id}
              </Text>

              <Text style={styles.distance}>
                {v.distance} m
              </Text>

            </View>

          ))}

        </ScrollView>

      </View>
    </>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 24,
    alignItems: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
  },

  subtitle: {
    marginBottom: 20,
    color: "#64748B",
  },

  stateBox: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },

  stateText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },

  section: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 10,
  },

  vehicleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },

  vehicleId: {
    fontWeight: "700",
  },

  distance: {
    fontWeight: "600",
    color: "#64748B",
  },

});