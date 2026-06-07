// utils/getRoute.ts

const polyline = require("@mapbox/polyline");


type LatLng = {
  lat: number;
  lng: number;
};

export async function getRoute(
  origin: LatLng,
  destination: LatLng
) {
  try {
    const url =
      "https://maps.googleapis.com/maps/api/directions/json" +
      `?origin=${origin.lat},${origin.lng}` +
      `&destination=${destination.lat},${destination.lng}` +
      "&mode=driving" +
      "&key=YOUR_GOOGLE_MAPS_API_KEY";

    const response = await fetch(url);
    const data = await response.json();

    if (!data.routes || data.routes.length === 0) {
      throw new Error("No route found");
    }

    const encodedPolyline = data.routes[0].overview_polyline.points;

    const decodedCoords = polyline
      .decode(encodedPolyline)
      .map((point: number[]) => ({
        latitude: point[0],
        longitude: point[1],
      }));

    return decodedCoords;
  } catch (error) {
    console.log("Error fetching route:", error);
    return [];
  }
}
