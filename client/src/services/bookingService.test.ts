
import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "./api";
import { createBooking } from "./bookingService";

vi.mock("./api", () => ({
  default: {
    post: vi.fn(),
  },
}));

describe("Booking Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should send a booking request with event ID and ticket quantity", async () => {
    const mockBooking = {
      id: "booking-123",
      eventId: "event-123",
      tickets: 2,
      status: "CONFIRMED",
    };

    vi.mocked(api.post).mockResolvedValue({
      data: {
        success: true,
        message: "Booking created successfully",
        data: mockBooking,
      },
    });

    const result = await createBooking("event-123", 2);

    expect(api.post).toHaveBeenCalledWith("/bookings", {
      eventId: "event-123",
      tickets: 2,
    });

    expect(result).toEqual(mockBooking);
  });

  it("should propagate API errors when booking fails", async () => {
    const error = new Error("Not enough seats available");

    vi.mocked(api.post).mockRejectedValue(error);

    await expect(
      createBooking("event-123", 5)
    ).rejects.toThrow("Not enough seats available");
  });
});
