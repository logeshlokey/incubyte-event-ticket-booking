
import api from "./api";
import type { Event } from "../types/event";

export type EventInput = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
};

interface EventResponse {
  success: boolean;
  data: Event;
}

export async function createAdminEvent(data: EventInput): Promise<Event> {
  const response = await api.post<EventResponse>("/events", data);
  return response.data.data;
}

export async function updateAdminEvent(
  id: string,
  data: Partial<EventInput>
): Promise<Event> {
  const response = await api.put<EventResponse>(`/events/${id}`, data);
  return response.data.data;
}

export async function deleteAdminEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
}

export async function addEventSeats(
  id: string,
  seats: number
): Promise<Event> {
  const response = await api.post<EventResponse>(`/events/${id}/seats`, {
    seats,
  });
  return response.data.data;
}
