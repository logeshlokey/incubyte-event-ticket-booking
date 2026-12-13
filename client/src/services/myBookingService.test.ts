
import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "./api";
import { getMyBookings, cancelBooking } from "./myBookingService";

vi.mock("./api", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe("My Booking Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch user bookings", async () => {
    const bookings = [
      { id: "booking-1", tickets: 2, status: "CONFIRMED" },
    ];

    vi.mocked(api.get).mockResolvedValue({
      data: { success: true, data: bookings },
    });

    const result = await getMyBookings();

    expect(api.get).toHaveBeenCalledWith("/bookings");
    expect(result).toEqual(bookings);
  });

  it("should cancel a booking", async () => {
    const booking = {
      id: "booking-1",
      tickets: 2,
      status: "CANCELLED",
    };

    vi.mocked(api.patch).mockResolvedValue({
      data: { success: true, data: booking },
    });

    const result = await cancelBooking("booking-1");

    expect(api.patch).toHaveBeenCalledWith(
      "/bookings/booking-1/cancel"
    );
    expect(result).toEqual(booking);
  });
});
