import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "clubify_access_token";
let memoryToken = null;

function getWebStorage() {
  if (Platform.OS === "web" && typeof window !== "undefined" && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export async function saveAuthToken(token) {
  memoryToken = token || null;
  const storage = getWebStorage();

  if (storage) {
    if (token) storage.setItem(TOKEN_KEY, token);
    else storage.removeItem(TOKEN_KEY);
    return;
  }

  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function getAuthToken() {
  if (memoryToken) return memoryToken;

  const storage = getWebStorage();
  const token = storage ? storage.getItem(TOKEN_KEY) : await SecureStore.getItemAsync(TOKEN_KEY);
  memoryToken = token || null;
  return memoryToken;
}

export async function clearAuthToken() {
  await saveAuthToken("");
}
