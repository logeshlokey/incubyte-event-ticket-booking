import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";

export class BookingServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "BookingServiceError";
  }
}

export interface CreateBookingInput {
  userId: string;
  eventId: string;
  tickets: number;
}

export const createBooking = async ({
  userId,
  eventId,
  tickets,
}: CreateBookingInput) => {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new BookingServiceError("Event not found", 404);
    }

    if (event.dateTime <= new Date()) {
      throw new BookingServiceError(
        "Cannot book tickets for an event that has already started",
        400
      );
    }

    // Atomically reserve seats only if enough remain and the event
    // has not started. This protects against concurrent bookings.
    const seatUpdate = await tx.event.updateMany({
      where: {
        id: eventId,
        dateTime: { gt: new Date() },
        availableSeats: { gte: tickets },
      },
      data: {
        availableSeats: { decrement: tickets },
      },
    });

    if (seatUpdate.count === 0) {
      const currentEvent = await tx.event.findUnique({
        where: { id: eventId },
      });

      if (!currentEvent) {
        throw new BookingServiceError("Event not found", 404);
      }

      if (currentEvent.dateTime <= new Date()) {
        throw new BookingServiceError(
          "Cannot book tickets for an event that has already started",
          400
        );
      }

      throw new BookingServiceError(
        "Not enough tickets available",
        409
      );
    }

    const totalPrice = new Prisma.Decimal(event.ticketPrice).mul(tickets);

    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: "CONFIRMED",
      },
      include: {
        event: true,
      },
    });
  });
};

export const getUserBookings = async (userId: string) => {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      event: true,
    },
    orderBy: {
      bookedAt: "desc",
    },
  });
};

export const cancelBooking = async (
  bookingId: string,
  userId: string
) => {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: {
        event: true,
      },
    });

    if (!booking) {
      throw new BookingServiceError("Booking not found", 404);
    }

    if (booking.userId !== userId) {
      throw new BookingServiceError(
        "You are not allowed to cancel this booking",
        403
      );
    }

    if (booking.status === "CANCELLED") {
      throw new BookingServiceError(
        "Booking has already been cancelled",
        409
      );
    }

    if (booking.event.dateTime <= new Date()) {
      throw new BookingServiceError(
        "Cannot cancel a booking after the event has started",
        400
      );
    }

    // Update conditionally so two simultaneous cancellation requests
    // cannot restore the same seats twice.
    const bookingUpdate = await tx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: "CONFIRMED",
      },
      data: {
        status: "CANCELLED",
      },
    });

    if (bookingUpdate.count === 0) {
      throw new BookingServiceError(
        "Booking has already been cancelled",
        409
      );
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: {
        availableSeats: {
          increment: booking.tickets,
        },
      },
    });

    return tx.booking.findUniqueOrThrow({
      where: { id: bookingId },
      include: {
        event: true,
      },
    });
  });
};