import * as Location from "expo-location";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { get, onDisconnect, ref, remove, update } from "firebase/database";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import { db } from "../config/firebaseConfig";

const GOOGLE_MAPS_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY";

export default function DriverMap() {
  const { lat, lng, name, signalId, vehicleId } = useLocalSearchParams();
  const router = useRouter();

  const actualSignalId = Array.isArray(signalId) ? signalId[0] : signalId;
  const actualVehicleId = Array.isArray(vehicleId) ? vehicleId[0] : vehicleId;

  const [location, setLocation] = useState<any>(null);
  const mapRef = useRef<MapView>(null);

  // 🔵 Activation Logic (UNCHANGED)
  useEffect(() => {
    if (!actualSignalId || !actualVehicleId) return;

    const activate = async () => {
      const vehicleRef = ref(db, `vehicles/${actualVehicleId}`);
      const snap = await get(vehicleRef);
      const previousSignal = snap.exists() ? snap.val().currentSignal : null;

      if (previousSignal) {
        await remove(
          ref(db, `signal/${previousSignal}/activeVehicles/${actualVehicleId}`)
        );

        const prevSignalRef = ref(db, `signal/${previousSignal}`);
        const prevSnap = await get(prevSignalRef);
        const prevData = prevSnap.val();
        const remaining = prevData?.activeVehicles
          ? Object.keys(prevData.activeVehicles).length
          : 0;

        if (remaining === 0) {
          await update(prevSignalRef, {
            active: false,
            state: "RED",
          });
        }
      }

      await update(ref(db, `signal/${actualSignalId}`), {
        active: true,
      });

      await update(
        ref(db, `signal/${actualSignalId}/activeVehicles`),
        { [actualVehicleId]: true }
      );

      const signalVehicleRef = ref(
        db,
        `signal/${actualSignalId}/activeVehicles/${actualVehicleId}`
      );

      onDisconnect(signalVehicleRef).remove();

      await update(vehicleRef, {
        currentSignal: actualSignalId,
      });
    };

    activate();
  }, [actualSignalId, actualVehicleId]);

  // 🔴 Crash Protection
  useEffect(() => {
    if (!actualVehicleId) return;
    const vehicleRef = ref(db, `vehicles/${actualVehicleId}`);
    onDisconnect(vehicleRef).remove();
  }, [actualVehicleId]);

  // 🔵 GPS Tracking
  useEffect(() => {
    let subscription: any;

    (async () => {
      await Location.requestForegroundPermissionsAsync();

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 2,
          timeInterval: 3000,
        },
        (loc) => {
          const { latitude, longitude } = loc.coords;

          setLocation({ latitude, longitude });

          if (!actualVehicleId) return;

          update(ref(db, `vehicles/${actualVehicleId}`), {
            latitude,
            longitude,
            lastUpdated: Date.now(),
          });

          mapRef.current?.animateCamera({
            center: { latitude, longitude },
            zoom: 17,
          });
        }
      );
    })();

    return () => {
      if (subscription) subscription.remove();
    };
  }, [actualVehicleId]);

  // 🔴 Manual End Navigation
  const endNavigation = async () => {
    if (!actualSignalId || !actualVehicleId) return;

    const signalRef = ref(db, `signal/${actualSignalId}`);
    const vehicleSignalRef = ref(
      db,
      `signal/${actualSignalId}/activeVehicles/${actualVehicleId}`
    );
    const vehicleRef = ref(db, `vehicles/${actualVehicleId}`);

    await remove(vehicleSignalRef);

    const snap = await get(signalRef);
    const data = snap.val();
    const remaining = data?.activeVehicles
      ? Object.keys(data.activeVehicles).length
      : 0;

    if (remaining === 0) {
      await update(signalRef, {
        active: false,
        state: "RED",
      });
    }

    await remove(vehicleRef);

    router.replace({
      pathname: "/VehicleLogin",
      params: { vehicleId: actualVehicleId },
    });
  };

  if (!location) {
    return (
      <View style={styles.center}>
        <Text>Getting live location...</Text>
      </View>
    );
  }

  return (
    <>
      {/* ❌ Remove default header */}
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        {/* Map Section */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={{ flex: 1 }}
            initialRegion={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            showsUserLocation
          >
            <Marker
              coordinate={location}
              title={String(actualVehicleId)}
            />

            <Marker
              coordinate={{
                latitude: Number(lat),
                longitude: Number(lng),
              }}
              title={String(name)}
              pinColor="blue"
            />

            {lat && lng && (
              <MapViewDirections
                origin={location}
                destination={{
                  latitude: Number(lat),
                  longitude: Number(lng),
                }}
                apikey={GOOGLE_MAPS_API_KEY}
                strokeWidth={4}
                strokeColor="#16A34A"
              />
            )}
          </MapView>
        </View>

        {/* Bottom Control Panel */}
        <View style={styles.bottomPanel}>
          <Text style={styles.label}>ACTIVE VEHICLE</Text>
          <Text style={styles.vehicle}>{actualVehicleId}</Text>
          <Text style={styles.destination}>{name}</Text>

          <TouchableOpacity
            style={styles.endButton}
            onPress={endNavigation}
          >
            <Text style={styles.endButtonText}>
              END NAVIGATION
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  mapContainer: {
    flex: 4,
  },

  bottomPanel: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#E2E8F0",
  },

  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#64748B",
    marginBottom: 4,
  },

  vehicle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },

  destination: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 12,
    fontWeight: "600",
  },

  endButton: {
    backgroundColor: "#DC2626",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  endButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});