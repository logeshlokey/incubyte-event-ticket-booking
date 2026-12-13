
import api from "./api";
import type { Event } from "../types/event";

interface EventDetailsApiResponse {
  success: boolean;
  data: Event;
}

export async function getEventById(id: string): Promise<Event> {
  const response = await api.get<EventDetailsApiResponse>(
    `/events/${id}`
  );

  return response.data.data;
}
