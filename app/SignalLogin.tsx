import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";

import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function SignalLogin() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  const signals = [
    { id: "signal1", label: "Nazreth Hospital Signal" },
    { id: "signal2", label: "SRN Hospital Signal" },
    { id: "signal3", label: "Phoenix Hospital Signal" },
    { id: "signal4", label: "UCER College Signal" },
    { id: "signal5", label: "UIT College Signal" },
  ];
  const proceed = () => {
    if (!selected) return;

    router.push({
      pathname: "/signal",
      params: { signalId: selected },
    });
  };

  return (
    <>
      {/* Remove default header */}
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Ionicons name="radio" size={22} color="#DC2626" />
          </View>

          <Text style={styles.title}>
           Traffic Signal Monitoring Panel
          </Text>

          <Text style={styles.subtitle}>
            Select a traffic signal to monitor
          </Text>
        </View>

        <Text style={styles.sectionLabel}>
          AVAILABLE SIGNALS
        </Text>

        {/* Grid */}
        <View style={styles.grid}>
        {signals.map((sig) => (
  <TouchableOpacity
    key={sig.id}
    style={[
      styles.card,
      selected === sig.id && styles.selectedCard,
    ]}
    onPress={() => setSelected(sig.id)}
  >
    <Text style={styles.signalText}>
      {`${sig.id} - ${sig.label}`.toUpperCase()}
    </Text>

    {selected === sig.id && (
      <Ionicons
        name="checkmark-circle"
        size={18}
        color="#DC2626"
        style={{ marginLeft: 8 }}
      />
    )}
  </TouchableOpacity>
))}
        </View>

        <TouchableOpacity
          style={[
            styles.proceedButton,
            !selected && styles.disabled,
          ]}
          onPress={proceed}
          disabled={!selected}
        >
          <Text style={styles.proceedText}>
            START MONITORING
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
    paddingHorizontal: 24,
    paddingTop: 100,
  },

  header: {
    alignItems: "center",
    marginBottom: 40,
  },

  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 4,
  },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#64748B",
    marginBottom: 16,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  
  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  
  selectedCard: {
    borderColor: "#DC2626",
    backgroundColor: "#FEF2F2",
  },

  signalText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },

  proceedButton: {
    marginTop: 24,
    backgroundColor: "#DC2626",
    padding: 18,
    borderRadius: 14,
    alignItems: "center",
  },

  disabled: {
    backgroundColor: "#94A3B8",
  },

  proceedText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});