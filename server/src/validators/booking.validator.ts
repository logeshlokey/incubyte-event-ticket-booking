import { z } from "zod";
import { Request, Response, NextFunction } from "express";

export const createBookingSchema = z.object({
  eventId: z.string().uuid("A valid event ID is required"),
  tickets: z.number().int().min(1, "At least one ticket is required"),
});

export const validateBooking = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const result = createBookingSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  req.body = result.data;
  next();
};