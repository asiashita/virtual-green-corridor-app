import { Stack } from "expo-router";
import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { db } from "../config/firebaseConfig";

export default function ApprovedList() {
  const [list, setList] = useState([]);

  useEffect(() => {
    const dbRef = ref(db, "vehicles");

    const unsubscribe = onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) return;

      let result = [];

      for (let uid in data) {
        if (data[uid].status === "approved") {
          result.push({
            vehicleNumber: data[uid].vehicleNumber,
            mobile: data[uid].authorityNumber,
          });
        }
      }

      // ✅ SORTING ADDED
      result.sort((a, b) =>
        a.vehicleNumber.localeCompare(b.vehicleNumber)
      );

      setList(result);
    });

    return () => unsubscribe();
  }, []);

  return (
    <><Stack.Screen options={{ title: "Approved Vehicles" }} />
    <ScrollView style={{ padding: 20, backgroundColor: "#FFFFFF" }}>
          {list.length === 0 ? (
              <Text>No approved vehicles found</Text>
          ) : (
              list.map((item, index) => (
                  <View
                      key={index}
                      style={{
                          backgroundColor: "#fff",
                          padding: 15,
                          borderRadius: 12,
                          marginBottom: 10,
                          elevation: 2,
                      }}
                  >
                      {/* ✅ NUMBERING ADDED */}
                      <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                          {index + 1}. {item.vehicleNumber}
                      </Text>

                      <Text style={{ fontSize: 14, color: "#555", marginTop: 4 }}>
                          📞 {item.mobile}
                      </Text>
                  </View>
              ))
          )}
      </ScrollView></>
  );
}