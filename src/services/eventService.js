import { apiRequest } from "./api";

export const fetchUpcomingEvents = () => apiRequest("/clubs/upcoming");

export const requestEventAttendance = (clubId, eventId) => apiRequest(`/clubs/${clubId}/events/${eventId}/attendance-requests`, { method: "POST" });
