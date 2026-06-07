import { ref, set } from "firebase/database";
import { db } from "../config/firebaseConfig";

const selectDestination = async (lat: number, lng: number) => {
  try {
    await set(ref(db, "vehicles/vehicle123/destination"), {
      lat,
      lng,
      timestamp: Date.now(),
    });

    console.log("Destination saved");
  } catch (err) {
    console.log("Error saving destination", err);
  }
};

export default selectDestination;
