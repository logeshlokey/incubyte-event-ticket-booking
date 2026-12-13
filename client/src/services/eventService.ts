
import api from "./api";
import type { Event, EventFilters } from "../types/event";

interface EventApiResponse {
  success: boolean;
  data: Event[] | { events: Event[] };
}

export async function getEvents(filters?: EventFilters): Promise<Event[]> {
  const hasFilters =
    filters !== undefined &&
    Object.values(filters).some(
      (value) => value !== undefined && value !== ""
    );

  const response = hasFilters
    ? await api.get<EventApiResponse>("/events/search", {
        params: filters,
      })
    : await api.get<EventApiResponse>("/events");

  const result = response.data.data;

  if (Array.isArray(result)) {
    return result;
  }

  return result.events;
}
