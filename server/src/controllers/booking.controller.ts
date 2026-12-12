import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  BookingServiceError,
  cancelBooking,
  createBooking,
  getUserBookings,
} from "../services/booking.service";

const handleError = (res: Response, error: unknown): void => {
  if (error instanceof BookingServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Booking API error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export const createBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const booking = await createBooking({
      userId: authReq.user.userId,
      eventId: req.body.eventId,
      tickets: req.body.tickets,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const getUserBookingsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const bookings = await getUserBookings(authReq.user.userId);

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const cancelBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const booking = await cancelBooking(
      req.params.id,
      authReq.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    handleError(res, error);
  }
};