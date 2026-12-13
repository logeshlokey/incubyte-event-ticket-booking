
import api from "./api";

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number | string;
  status: "CONFIRMED" | "CANCELLED";
  bookedAt: string;
}

interface BookingApiResponse {
  success: boolean;
  message?: string;
  data: Booking;
}

export async function createBooking(
  eventId: string,
  tickets: number
): Promise<Booking> {
  const response = await api.post<BookingApiResponse>("/bookings", {
    eventId,
    tickets,
  });

  return response.data.data;
}
