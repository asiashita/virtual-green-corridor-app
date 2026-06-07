import { Stack, useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { db } from "../config/firebaseConfig";

export default function AdminAuth() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    try {
      const snapshot = await get(ref(db, "admins"));

      if (snapshot.exists()) {
        const admins = snapshot.val();
        let authenticated = false;

        Object.keys(admins).forEach((key) => {
          if (
            admins[key].email === email &&
            admins[key].password === password
          ) {
            authenticated = true;
          }
        });

        if (authenticated) {
          router.replace("/AdminDashboard");
        } else {
          Alert.alert("Access Denied", "Invalid admin credentials");
        }
      } else {
        Alert.alert("Error", "No admins found in database");
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Branding Section */}
        <View style={styles.header}>
          <Text style={styles.systemTitle}>Green Corridor</Text>
          <Text style={styles.systemSubtitle}>
            District Traffic Control Panel
          </Text>
        </View>

        {/* Login Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Admin Login</Text>

          <TextInput
            placeholder="Admin Email"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Login to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  header: {
    alignItems: "center",
    marginBottom: 35,
  },

  systemTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.5,
  },

  systemSubtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 6,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 26,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 6,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 20,
    textAlign: "center",
  },

  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 15,
    borderRadius: 14,
    marginBottom: 16,
    fontSize: 14,
    color: "#0F172A",
  },

  button: {
    backgroundColor: "#16A34A",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 8,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.5,
  },
});