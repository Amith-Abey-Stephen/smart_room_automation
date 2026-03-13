import { ref, onValue, set, get } from "firebase/database";
import { db } from "./firebase";

/**
 * Subscribe to a device status.
 * @param {string} deviceName - "light" or "fan"
 * @param {function} callback - Called whenever the status changes.
 * @returns {function} Unsubscribe function.
 */
export const listenToDeviceStatus = (deviceName, callback) => {
  const deviceRef = ref(db, `SmartRoom/${deviceName}Status`);
  const unsubscribe = onValue(deviceRef, (snapshot) => {
    const data = snapshot.val();
    callback(data === true);
  });
  return unsubscribe;
};

/**
 * Update the device status in Firebase.
 * @param {string} deviceName - "light" or "fan"
 * @param {boolean} status - New status for the device.
 */
export const setDeviceStatus = async (deviceName, status) => {
  const deviceRef = ref(db, `SmartRoom/${deviceName}Status`);
  try {
    await set(deviceRef, status);
  } catch (error) {
    console.error(`Error setting ${deviceName} status:`, error);
    throw error;
  }
};

/**
 * Toggle the device status.
 * @param {string} deviceName - "light" or "fan"
 */
export const toggleDevice = async (deviceName) => {
  const deviceRef = ref(db, `SmartRoom/${deviceName}Status`);
  try {
    const snapshot = await get(deviceRef);
    const currentStatus = snapshot.val() === true;
    await set(deviceRef, !currentStatus);
  } catch (error) {
    console.error(`Error toggling ${deviceName} status:`, error);
    throw error;
  }
};
