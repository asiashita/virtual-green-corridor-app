import { useEffect } from "react";
import { Text, View } from "react-native";
import { getRoute } from "../utils/getRoute";

export default function TestRoute() {
  useEffect(() => {
    async function testRoute() {
      const route = await getRoute(
        { lat: 28.6139, lng: 77.2090 },
        { lat: 28.5355, lng: 77.3910 }
      );

      console.log("Route points:", route.length);
    }

    testRoute();
  }, []);

  return (
    <View>
      <Text>Testing Route… Check console</Text>
    </View>
  );
}
