import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Index() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="shield-checkmark" size={28} color="#16A34A" />
          </View>
          <Text style={[styles.title, { textAlign: "center" }]}>
  Virtual Green Corridor for Emergency Vehicle
</Text>
          <Text style={styles.subtitle}>District Traffic Control System</Text>
        </View>

        {/* Question */}
        <Text style={styles.question}>Who are you?</Text>

        {/* Driver Button */}
        <TouchableOpacity
          style={styles.driverButton}
          onPress={() => router.push("/VehicleAuthScreen")}
        >
          <Ionicons name="car-sport" size={26} color="#FFFFFF" />
          <Text style={styles.buttonText}>Emergency Vehicle</Text>
        </TouchableOpacity>

        {/* Admin Button */}
        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/AdminAuth")}
        >
          <Ionicons name="shield" size={26} color="#FFFFFF" />
          <Text style={styles.buttonText}>District Admin</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 24,
    justifyContent: "center",
  },

  header: {
    alignItems: "center",
    marginBottom: 50,
  },

  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
    fontWeight: "600",
  },

  question: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 24,
    textAlign: "center",
  },

  driverButton: {
    flexDirection: "row",
    backgroundColor: "#16A34A",
    paddingVertical: 20,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    gap: 10,
    elevation: 5,
  },

  adminButton: {
    flexDirection: "row",
    backgroundColor: "#1E293B",
    paddingVertical: 20,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    elevation: 5,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
});