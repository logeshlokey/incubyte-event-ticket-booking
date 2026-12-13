import { Request, Response } from "express";
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  EventServiceError,
  getUpcomingEvents,
  getEventById,
  searchEvents,
  updateEvent,
} from "../services/event.service";

const handleError = (res: Response, error: unknown) => {
  if (error instanceof EventServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Event API error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export const createEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const event = await createEvent(req.body);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const getUpcomingEventsController = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const events = await getUpcomingEvents();

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const getEventByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const event = await getEventById(req.params.id);

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const searchEventsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const filters = {
      name: req.query.name as string | undefined,
      venue: req.query.venue as string | undefined,
      category: req.query.category as string | undefined,
      startDate: req.query.startDate as string | undefined,
      endDate: req.query.endDate as string | undefined,
      minPrice: req.query.minPrice as string | undefined,
      maxPrice: req.query.maxPrice as string | undefined,
    };

    const events = await searchEvents(filters);

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const updateEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const event = await updateEvent(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const addEventSeatsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const event = await addEventSeats(req.params.id, req.body.seats);

    res.status(200).json({
      success: true,
      message: "Seats added successfully",
      data: event,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const deleteEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await deleteEvent(req.params.id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    handleError(res, error);
  }
};