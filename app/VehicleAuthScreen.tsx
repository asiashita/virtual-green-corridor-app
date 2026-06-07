import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { Stack, useRouter } from "expo-router";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { get, ref, set } from "firebase/database";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../config/firebaseConfig";


export default function VehicleAuthScreen() {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [authorityNumber, setAuthorityNumber] = useState("");
  const [organization, setOrganization] = useState("");
  const [name, setName] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const router = useRouter();

  const handleAuth = async () => {
    if (!vehicleNumber || !authorityNumber) {
      Alert.alert("Error", "All fields required");
      return;
    }
  
    // Extra validation only during registration
    if (isSignup) {
      const hasLetter = /[a-zA-Z]/.test(vehicleNumber);
      const hasNumber = /[0-9]/.test(vehicleNumber);
  
      if (!hasLetter || !hasNumber) {
        Alert.alert(
          "Invalid Vehicle Number",
          "Vehicle number must contain both letters and numbers."
        );
        return;
      }
  
      const mobileRegex = /^[0-9]{10}$/;
      if (!mobileRegex.test(authorityNumber)) {
        Alert.alert(
          "Invalid Mobile Number",
          "Mobile number must be exactly 10 digits."
        );
        return;
      }
  
      if (!organization) {
        Alert.alert("Error", "Please select an organization.");
        return;
      }
  
      if (!name.trim()) {
        Alert.alert("Error", "Please enter your name.");
        return;
      }
    }
  
    const email = `${vehicleNumber.toLowerCase()}@greencorridor.com`;
    const password = authorityNumber;
  
    try {
      // =========================
      // 🔹 SIGNUP FLOW
      // =========================
      if (isSignup) {
        try {
          // Try creating new account
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );
  
          const uid = userCredential.user.uid;
  
          await set(ref(db, `vehicles/${uid}`), {
            vehicleNumber,
            authorityNumber,
            organization,
            name,
            status: "pending",
            active: false,
            createdAt: Date.now(),
          });
  
          Alert.alert(
            "Registered",
            "Registration successful. Please wait for admin approval."
          );
  
          return;
        } catch (error: any) {
          // If account already exists
          if (error.code === "auth/email-already-in-use") {
            // Sign in instead
            const userCredential = await signInWithEmailAndPassword(
              auth,
              email,
              password
            );
  
            const uid = userCredential.user.uid;
  
            const snapshot = await get(ref(db, `vehicles/${uid}`));
  
            if (!snapshot.exists()) {
              Alert.alert("Error", "Driver record not found.");
              return;
            }
  
            const driverData = snapshot.val();
  
            if (driverData.status === "approved") {
              Alert.alert(
                "Already Approved",
                "This vehicle is already approved. Please login instead."
              );
              return;
            }
  
            if (driverData.status === "pending") {
              Alert.alert(
                "Already Registered",
                "Your registration is still under review."
              );
              return;
            }
  
            if (driverData.status === "rejected") {
              // 🔥 Reset to pending
              await set(ref(db, `vehicles/${uid}`), {
                ...driverData,
                organization,
                name,
                status: "pending",
                updatedAt: Date.now(),
              });
  
              Alert.alert(
                "Re-Registration Submitted",
                "Your application has been resubmitted for approval."
              );
  
              return;
            }
          } else {
            Alert.alert("Auth Error", error.message);
            return;
          }
        }
      }
  
      // =========================
      // 🔹 LOGIN FLOW
      // =========================
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
  
      const uid = userCredential.user.uid;
  
      const snapshot = await get(ref(db, `vehicles/${uid}`));
  
      if (!snapshot.exists()) {
        Alert.alert("Error", "Driver data not found.");
        return;
      }
  
      const driverData = snapshot.val();
  
      if (driverData.status === "pending") {
        Alert.alert(
          "Pending Approval",
          "Your account is awaiting admin approval."
        );
        return;
      }
  
      if (driverData.status === "rejected") {
        Alert.alert(
          "Registration Rejected",
          "Your registration was rejected. You may re-register."
        );
        return;
      }
  
      // ✅ Only approved drivers continue
      router.push({
        pathname: "/VehicleLogin",
        params: { vehicleId: vehicleNumber },
      });
  
    } catch (error: any) {
      Alert.alert("Auth Error", error.message);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="shield-checkmark" size={22} color="#16A34A" />
          </View>
          <Text style={styles.title}>
            {isSignup ? "Vehicle Registration" : "Vehicle Login"}
          </Text>
          <Text style={styles.caption}>
            Secure corridor access authentication
          </Text>
        </View>

        <Text style={styles.sectionLabel}>CREDENTIALS</Text>

        <View style={styles.accentWrapper}>
          <View style={styles.card}>
            <Text style={styles.inputLabel}>VEHICLE NUMBER</Text>
            <TextInput
              placeholder="Enter vehicle number"
              placeholderTextColor="#94A3B8"
              value={vehicleNumber}
              onChangeText={setVehicleNumber}
              style={[
                styles.input,
                focused === "vehicle" && styles.inputFocused,
              ]}
              onFocus={() => setFocused("vehicle")}
              onBlur={() => setFocused(null)}
            />

            <Text style={[styles.inputLabel, { marginTop: 18 }]}>
              AUTHORITY MOBILE NUMBER
            </Text>
            <TextInput
              placeholder="Enter authority mobile"
              placeholderTextColor="#94A3B8"
              value={authorityNumber}
              onChangeText={setAuthorityNumber}
              secureTextEntry
              keyboardType="number-pad"
              maxLength={10}
              style={[
                styles.input,
                focused === "authority" && styles.inputFocused,
              ]}
              onFocus={() => setFocused("authority")}
              onBlur={() => setFocused(null)}
            />

            {/* ✅ Extra Fields Only for Registration */}
            {isSignup && (
              <>
                <Text style={[styles.inputLabel, { marginTop: 18 }]}>
                  ORGANIZATION
                </Text>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={organization}
                    onValueChange={(itemValue) =>
                      setOrganization(itemValue)
                    }
                  >
                    <Picker.Item label="Select Organization" value="" />
                    <Picker.Item label="Organization 1" value="org1" />
                    <Picker.Item label="Organization 2" value="org2" />
                    <Picker.Item label="Organization 3" value="org3" />
                    <Picker.Item label="Organization 4" value="org4" />
                  </Picker>
                </View>

                <Text style={[styles.inputLabel, { marginTop: 18 }]}>
                  YOUR NAME
                </Text>
                <TextInput
                  placeholder="Enter your name"
                  placeholderTextColor="#94A3B8"
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                />
              </>
            )}
          </View>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleAuth}>
          <Ionicons name="log-in" size={18} color="#FFFFFF" />
          <Text style={styles.buttonText}>
            {isSignup ? "REGISTER VEHICLE" : "LOGIN"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsSignup(!isSignup)}>
          <Text style={styles.toggleText}>
            {isSignup
              ? "ALREADY REGISTERED? LOGIN"
              : "NEW VEHICLE? REGISTER"}
          </Text>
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
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  inputFocused: {
    borderColor: "#16A34A",
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    marginTop: 6,
    overflow: "hidden",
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
    marginBottom: 18,
    gap: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  toggleText: {
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    color: "#16A34A",
  },
});