
import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "./api";
import { getEvents } from "./eventService";

vi.mock("./api", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("Event Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch all upcoming events", async () => {
    const mockEvents = [
      {
        id: "event-1",
        eventCode: "EVT001",
        name: "Tech Conference",
        venue: "Chennai",
        category: "Technology",
        dateTime: "2027-01-15T10:00:00.000Z",
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 80,
      },
    ];

    vi.mocked(api.get).mockResolvedValue({
      data: { success: true, data: mockEvents },
    });

    const result = await getEvents();

    expect(api.get).toHaveBeenCalledWith("/events");
    expect(result).toEqual(mockEvents);
  });

  it("should search events using filters", async () => {
    const mockEvents = [
      {
        id: "event-2",
        eventCode: "EVT002",
        name: "Developer Meetup",
        venue: "Chennai",
        category: "Technology",
        dateTime: "2027-02-10T10:00:00.000Z",
        ticketPrice: 300,
        totalSeats: 50,
        availableSeats: 40,
      },
    ];

    vi.mocked(api.get).mockResolvedValue({
      data: { success: true, data: mockEvents },
    });

    const filters = {
      name: "Developer",
      venue: "Chennai",
      category: "Technology",
      minPrice: 100,
      maxPrice: 500,
    };

    const result = await getEvents(filters);

    expect(api.get).toHaveBeenCalledWith("/events/search", {
      params: filters,
    });
    expect(result).toEqual(mockEvents);
  });

  it("should return an empty array when no events are found", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: { success: true, data: [] },
    });

    const result = await getEvents({ name: "Nonexistent Event" });

    expect(result).toEqual([]);
  });
});
