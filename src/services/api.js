import Constants from "expo-constants";
import { Platform } from "react-native";
import { clearAuthToken, getAuthToken } from "./tokenStore";

function getDevelopmentApiUrl() {
  // A phone's localhost is the phone itself. During Expo development, use the
  // Metro host so a physical device can reach the local API as well.
  const hostUri = Constants.expoConfig?.hostUri || Constants.manifest2?.extra?.expoClient?.hostUri;
  const host = hostUri?.split(":")[0];
  return host ? `http://${host}:4000/api` : "http://localhost:4000/api";
}

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;
const isNativeLocalhost =
  Platform.OS !== "web" &&
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(configuredApiUrl || "");

function getWebApiUrl() {
  if (Platform.OS !== "web" || typeof window === "undefined") return configuredApiUrl;

  const browserHost = window.location.hostname;
  const configuredUsesLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(configuredApiUrl || "");
  const browserUsesLocalhost = browserHost === "localhost" || browserHost === "127.0.0.1";

  // When Expo web is opened through a LAN address, localhost would refer to
  // the viewer's device instead of the machine that runs the Express API.
  if (configuredUsesLocalhost && !browserUsesLocalhost) {
    return `http://${browserHost}:4000/api`;
  }

  return configuredApiUrl;
}

// Keep localhost for web, but avoid sending an Expo Go device to its own
// localhost when the example development environment variable is in use.
const webApiUrl = getWebApiUrl();
const baseUrl = !webApiUrl || isNativeLocalhost
  ? getDevelopmentApiUrl()
  : webApiUrl;

export function getApiBaseUrl() {
  return baseUrl;
}

export async function apiRequest(path, options = {}) {
  const token = await getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Sunucuya bağlanılamadı. API adresini ve sunucunun çalıştığını kontrol edin.");
  }

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      await clearAuthToken();
    }
   throw new Error(
  body?.message ||
  body?.error ||
  `Sunucu isteği başarısız oldu. HTTP ${response.status}`
);
  }

  return body;
}
