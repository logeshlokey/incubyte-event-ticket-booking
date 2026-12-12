import { Request, Response, NextFunction } from "express";
import { z } from "zod";

const eventFields = {
  eventCode: z.string().trim().min(1, "Event code is required"),
  name: z.string().trim().min(1, "Event name is required"),
  venue: z.string().trim().min(1, "Venue is required"),
  category: z.string().trim().min(1, "Category is required"),
  dateTime: z.string().datetime({ offset: true }),
  ticketPrice: z.number().finite().min(0, "Ticket price cannot be negative"),
  totalSeats: z.number().int().positive("Total seats must be positive"),
  availableSeats: z.number().int().min(0, "Available seats cannot be negative"),
};

export const createEventSchema = z.object({
  ...eventFields,
}).refine(
  (data) => data.availableSeats <= data.totalSeats,
  {
    message: "Available seats cannot exceed total seats",
    path: ["availableSeats"],
  }
);

export const updateEventSchema = z.object({
  eventCode: eventFields.eventCode.optional(),
  name: eventFields.name.optional(),
  venue: eventFields.venue.optional(),
  category: eventFields.category.optional(),
  dateTime: eventFields.dateTime.optional(),
  ticketPrice: eventFields.ticketPrice.optional(),
  totalSeats: eventFields.totalSeats.optional(),
  availableSeats: eventFields.availableSeats.optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required",
});

export const addSeatsSchema = z.object({
  seats: z.number().int().positive("Seats to add must be a positive integer"),
});

export const validate =
  (schema: z.ZodTypeAny) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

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