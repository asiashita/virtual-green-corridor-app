
import { Stack, useLocalSearchParams } from "expo-router";
import { onValue, ref, update } from "firebase/database";
import { getDistance } from "geolib";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { db } from "../config/firebaseConfig";

const GREEN_THRESHOLD = 100;

export default function SignalScreen() {
  const params = useLocalSearchParams();
  const signalId = Array.isArray(params.signalId)
    ? params.signalId[0]
    : params.signalId;

  const [signalState, setSignalState] = useState("NEUTRAL");
  const [activeVehiclesList, setActiveVehiclesList] = useState<
    { id: string; distance: number }[]
  >([]);
  const [activeVehicleIds, setActiveVehicleIds] = useState<string[]>([]);
  const [vehicleDistances, setVehicleDistances] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    if (!signalId) return;
  
    const signalRef = ref(db, `signal/${signalId}`);
        const vehicleListeners: { [key: string]: any } = {};
  
    let signalData: any = null;
  
    const computeState = async (vehiclesMap: any) => {
      if (!signalData) return;
    
      const activeVehicles = signalData.activeVehicles || {};
      const activeIds = Object.keys(activeVehicles);
    
      let vehiclesArray: { id: string; distance: number }[] = [];
      let shouldBeGreen = false;
    
      activeIds.forEach((id) => {
        const vehicle = vehiclesMap[id];
    
        if (
          vehicle &&
          typeof vehicle.latitude === "number" &&
          typeof vehicle.longitude === "number"
        ) {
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
    
          vehiclesArray.push({
            id,
            distance,
          });
    
          // IMPORTANT: if ANY vehicle is inside threshold
          if (distance <= GREEN_THRESHOLD) {
            shouldBeGreen = true;
          }
        }
      });
    
      vehiclesArray.sort((a, b) => a.distance - b.distance);
    
      const newState = shouldBeGreen ? "GREEN" : "NEUTRAL";
    
      if (signalData.state !== newState) {
        await update(signalRef, { state: newState });
      }
    
      setSignalState(newState);
      setActiveVehiclesList(vehiclesArray);
    };
  
    const unsubSignal = onValue(signalRef, (snap) => {
      signalData = snap.val();
  
      const activeVehicles = signalData?.activeVehicles || {};
      const activeIds = Object.keys(activeVehicles);
  
      const vehiclesMap: any = {};
  
      // Remove old listeners
      Object.keys(vehicleListeners).forEach((id) => {
        if (!activeIds.includes(id)) {
          vehicleListeners[id]();
          delete vehicleListeners[id];
        }
      });
  
      // Add listeners only for active vehicles
      activeIds.forEach((id) => {
        if (!vehicleListeners[id]) {
          const vehicleRef = ref(db, `vehicles/${id}`);
  
          vehicleListeners[id] = onValue(vehicleRef, (vehicleSnap) => {
            vehiclesMap[id] = vehicleSnap.val();
            computeState({ ...vehiclesMap });
          });
        }
      });
  
      if (activeIds.length === 0) {
        setActiveVehiclesList([]);
        setSignalState("NEUTRAL");
      }
    });
  
    return () => {
      unsubSignal();
      Object.values(vehicleListeners).forEach((unsub) => unsub());
    };
  }, [signalId]);
  useEffect(() => {
    if (!signalId) return;
    console.log("Signal ID:", signalId);
    const activeRef = ref(db, `signal/${signalId}`);

    const unsubscribe = onValue(activeRef, (snapshot) => {
  const signalData = snapshot.val();

  console.log("signal data:", signalData);

  const activeVehicles = signalData?.activeVehicles || {};
  const ids = Object.keys(activeVehicles);

  setActiveVehicleIds(ids);
});
  
    return () => unsubscribe();
  }, [signalId]);
  useEffect(() => {
    if (!signalId) return;
  
    const signalRef = ref(db, `signal/${signalId}`);
  
    const unsubSignal = onValue(signalRef, (snap) => {
      const signalData = snap.val();
      if (!signalData?.latitude || !signalData?.longitude) return;
  
      const signalLat = signalData.latitude;
      const signalLng = signalData.longitude;
  
      const distanceMap: { [key: string]: number } = {};
  
      activeVehicleIds.forEach((id) => {
        const vehicleRef = ref(db, `vehicles/${id}`);
  
        onValue(vehicleRef, (vehicleSnap) => {
          const vehicle = vehicleSnap.val();
          if (
            vehicle &&
            typeof vehicle.latitude === "number" &&
            typeof vehicle.longitude === "number"
          ) {
            const d = getDistance(
              { latitude: signalLat, longitude: signalLng },
              { latitude: vehicle.latitude, longitude: vehicle.longitude }
            );
  
            distanceMap[id] = d;
            setVehicleDistances({ ...distanceMap });
          }
        });
      });
    });
  
    return () => unsubSignal();
  }, [activeVehicleIds, signalId]);
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        {/* Header */}
        <Text style={styles.sectionLabel}>SIGNAL CONTROL</Text>
        <Text style={styles.signalId}>Signal ID: {signalId}</Text>

        {/* Improved Status Card */}
        <View
          style={[
            styles.statusCard,
            {
              backgroundColor:
  signalState === "GREEN" ? "#DCFCE7" : "#F1F5F9",
borderColor:
  signalState === "GREEN" ? "#16A34A" : "#CBD5E1",
            },
          ]}
        >
          <Text
            style={[
              styles.stateText,
              {
                color:
  signalState === "GREEN"
    ? "#16A34A"
    : "#475569",
              },
            ]}
          >
            {signalState}
          </Text>

          <Text style={styles.stateSubText}>
            {signalState === "GREEN"
              ? "Emergency vehicle within threshold"
              : "No vehicle in range"}
          </Text>
        </View>

        {/* Vehicle List Panel */}
        {/* Vehicle List Panel */}
<View style={styles.infoPanel}>
  <Text style={styles.infoLabel}>ACTIVE VEHICLES</Text>

  {activeVehicleIds.length === 0 ? (
    <Text style={styles.noVehicleText}>
      No active vehicles
    </Text>
  ) : (
    activeVehicleIds.map((id) => (
      <View key={id} style={styles.vehicleRow}>
        <Text style={styles.vehicleName}>{id}</Text>
        <Text style={styles.vehicleDistance}>
          {vehicleDistances[id] !== undefined
            ? `${vehicleDistances[id]} m away`
            : "Calculating..."}
        </Text>
      </View>
    ))
  )}
</View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: 100,
    alignItems: "center",
  },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#64748B",
    marginBottom: 6,
  },

  signalId: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 40,
  },

  statusCard: {
    width: "85%",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 2,
    elevation: 3,
    marginBottom: 30,
  },

  stateText: {
    fontSize: 28,
    fontWeight: "800",
  },

  stateSubText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },

  infoPanel: {
    width: "85%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
  },

  infoLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#64748B",
  },

  noVehicleText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
  },

  vehicleRow: {
    marginTop: 14,
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  vehicleName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },

  vehicleDistance: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
    fontWeight: "600",
  },
});