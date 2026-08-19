import { apiRequest } from "./api";

export const fetchActiveAnnouncements = () => apiRequest("/clubs/announcements/active");
