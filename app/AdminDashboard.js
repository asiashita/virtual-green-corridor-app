import { Stack, useRouter } from "expo-router";
import { onValue, ref, update } from "firebase/database";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../config/firebaseConfig";

export default function AdminDashboard() {
  const router = useRouter();

  const [drivers, setDrivers] = useState({});
  const [pendingCount, setPendingCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);

  useEffect(() => {
    const driversRef = ref(db, "vehicles");

    const unsubscribe = onValue(driversRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setDrivers(data);

        let pending = 0;
        let approved = 0;

        Object.values(data).forEach((driver) => {
          if (driver.status === "pending") pending++;
          if (driver.status === "approved") approved++;
        });

        setPendingCount(pending);
        setApprovedCount(approved);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleApprove = (uid) => {
    update(ref(db, `vehicles/${uid}`), {
      status: "approved",
    });
  };

  const handleReject = (uid) => {
    update(ref(db, `vehicles/${uid}`), {
      status: "rejected",
    });
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView style={styles.container}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>District Control Panel</Text>
          <Text style={styles.subtitle}>Prayagraj Monitoring</Text>
        </View>

        {/* Stats Section */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending Drivers</Text>
          </View>

          <TouchableOpacity
  style={styles.statCard}
  onPress={() => router.push("/ApprovedList")}
>
  <Text style={styles.statNumber}>{approvedCount}</Text>
  <Text style={styles.statLabel}>Approved Drivers</Text>
</TouchableOpacity>
        </View>

        {/* Pending Drivers List */}
        <Text style={styles.sectionTitle}>Driver Approvals</Text>

        {Object.keys(drivers).map((uid) => {
          const driver = drivers[uid];

          if (driver.status !== "pending") return null;

          return (
            <View key={uid} style={styles.card}>
              <Text style={styles.driverName}>{driver.name}</Text>
              <Text style={styles.driverInfo}>
                Vehicle: {driver.vehicleNumber}
              </Text>
              <Text style={styles.driverInfo}>
                Organization: {driver.organization}
              </Text>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.approveButton}
                  onPress={() => handleApprove(uid)}
                >
                  <Text style={styles.buttonText}>Approve</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.rejectButton}
                  onPress={() => handleReject(uid)}
                >
                  <Text style={styles.buttonText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* Monitoring Button */}
        <TouchableOpacity
          style={styles.monitorButton}
          onPress={() => router.push("/SignalLogin")}
        >
          <Text style={styles.monitorButtonText}>
            Start Signal Monitoring
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 20,
    paddingTop: 40,
  },

  header: {
    marginBottom: 25,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 4,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    flex: 0.48,
    padding: 20,
    borderRadius: 18,
    alignItems: "center",
    elevation: 4,
  },

  statNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: "#16A34A",
  },

  statLabel: {
    marginTop: 6,
    fontSize: 12,
    color: "#64748B",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 15,
    color: "#0F172A",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 15,
    elevation: 3,
  },

  driverName: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
    color: "#0F172A",
  },

  driverInfo: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 2,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },

  approveButton: {
    backgroundColor: "#16A34A",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 12,
  },

  rejectButton: {
    backgroundColor: "#DC2626",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 12,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  monitorButton: {
    backgroundColor: "#1E293B",
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 30,
    marginBottom: 50,
  },

  monitorButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
});