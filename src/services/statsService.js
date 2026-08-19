import { apiRequest } from "./api";

export async function fetchHomeStats() {
  const data = await apiRequest("/stats");
  return data.stats;
}
