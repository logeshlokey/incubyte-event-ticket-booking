
import api from "./api";
import type { Booking } from "./bookingService";

interface BookingsResponse {
  success: boolean;
  data: Booking[];
}

interface BookingResponse {
  success: boolean;
  data: Booking;
}

export async function getMyBookings(): Promise<Booking[]> {
  const response = await api.get<BookingsResponse>("/bookings");
  return response.data.data;
}

export async function cancelBooking(id: string): Promise<Booking> {
  const response = await api.patch<BookingResponse>(
    `/bookings/${id}/cancel`
  );
  return response.data.data;
}
