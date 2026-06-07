
import { Pressable, StyleSheet, Text, View } from "react-native";

type Role = "driver" | "signalLogin";

type Props = {
  setRole: (role: Role) => void;
};

export default function RoleScreen({ setRole }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Green Corridor</Text>
      <Text style={styles.subtitle}>Choose your role</Text>

      <Pressable style={styles.button} onPress={() => setRole("driver")}>
        <Text style={styles.buttonText}>Driver</Text>
      </Pressable>

      <Pressable style={styles.button} onPress={() => setRole("signalLogin")}>
        <Text style={styles.buttonText}>Traffic Signal</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 10 },
  subtitle: { fontSize: 16, marginBottom: 30 },
  button: {
    backgroundColor: "#16A34A",
    padding: 15,
    borderRadius: 10,
    width: 200,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: { color: "#fff", fontSize: 16 },
});
