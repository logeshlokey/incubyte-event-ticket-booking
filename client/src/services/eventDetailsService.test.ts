
import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "./api";
import { getEventById } from "./eventDetailsService";

vi.mock("./api", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("Event Details Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch an event by its ID", async () => {
    const mockEvent = {
      id: "event-123",
      eventCode: "TECH-001",
      name: "Technology Conference",
      venue: "Chennai Trade Centre",
      category: "Technology",
      dateTime: "2027-01-15T10:00:00.000Z",
      ticketPrice: 500,
      totalSeats: 100,
      availableSeats: 80,
    };

    vi.mocked(api.get).mockResolvedValue({
      data: {
        success: true,
        data: mockEvent,
      },
    });

    const result = await getEventById("event-123");

    expect(api.get).toHaveBeenCalledWith("/events/event-123");
    expect(result).toEqual(mockEvent);
  });

  it("should propagate errors when an event is not found", async () => {
    vi.mocked(api.get).mockRejectedValue(
      new Error("Event not found")
    );

    await expect(
      getEventById("invalid-event-id")
    ).rejects.toThrow("Event not found");
  });
});
