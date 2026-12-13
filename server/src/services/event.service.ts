import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
}

export interface UpdateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string;
  ticketPrice?: number;
  totalSeats?: number;
  availableSeats?: number;
}

export class EventServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "EventServiceError";
  }
}

export const createEvent = async (data: CreateEventInput) => {
  try {
    return await prisma.event.create({
      data: {
        eventCode: data.eventCode,
        name: data.name,
        venue: data.venue,
        category: data.category,
        dateTime: new Date(data.dateTime),
        ticketPrice: new Prisma.Decimal(data.ticketPrice),
        totalSeats: data.totalSeats,
        availableSeats: data.availableSeats,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new EventServiceError("Event code already exists", 409);
    }

    throw error;
  }
};

export const getUpcomingEvents = async () => {
  return prisma.event.findMany({
    where: {
      dateTime: {
        gte: new Date(),
      },
    },
    orderBy: {
      dateTime: "asc",
    },
  });
};

export const getEventById = async (id: string) => {
  const event = await prisma.event.findUnique({
    where: { id },
  });

  if (!event) {
    throw new EventServiceError("Event not found", 404);
  }

  return event;
};

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export const searchEvents = async (filters: EventSearchFilters) => {
  const where: Prisma.EventWhereInput = {
    dateTime: {
      gte: new Date(),
    },
  };

  if (filters.name) {
    where.name = {
      contains: filters.name,
      mode: "insensitive",
    };
  }

  if (filters.venue) {
    where.venue = {
      contains: filters.venue,
      mode: "insensitive",
    };
  }

  if (filters.category) {
    where.category = {
      contains: filters.category,
      mode: "insensitive",
    };
  }

  if (filters.startDate || filters.endDate) {
    const dateFilter: Prisma.DateTimeFilter = {};

    if (filters.startDate) {
      const start = new Date(filters.startDate);
      if (Number.isNaN(start.getTime())) {
        throw new EventServiceError("Invalid startDate", 400);
      }
      dateFilter.gte = start;
    }

    if (filters.endDate) {
      const end = new Date(filters.endDate);
      if (Number.isNaN(end.getTime())) {
        throw new EventServiceError("Invalid endDate", 400);
      }
      dateFilter.lte = end;
    }

    where.dateTime = dateFilter;
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const priceFilter: Prisma.DecimalFilter = {};

    if (filters.minPrice !== undefined) {
      const min = Number(filters.minPrice);
      if (!Number.isFinite(min) || min < 0) {
        throw new EventServiceError("Invalid minPrice", 400);
      }
      priceFilter.gte = new Prisma.Decimal(min);
    }

    if (filters.maxPrice !== undefined) {
      const max = Number(filters.maxPrice);
      if (!Number.isFinite(max) || max < 0) {
        throw new EventServiceError("Invalid maxPrice", 400);
      }
      priceFilter.lte = new Prisma.Decimal(max);
    }

    if (
      priceFilter.gte !== undefined &&
      priceFilter.lte !== undefined &&
      Number(priceFilter.gte) > Number(priceFilter.lte)
    ) {
      throw new EventServiceError(
        "minPrice cannot be greater than maxPrice",
        400
      );
    }

    where.ticketPrice = priceFilter;
  }

  return prisma.event.findMany({
    where,
    orderBy: {
      dateTime: "asc",
    },
  });
};

export const updateEvent = async (
  id: string,
  data: UpdateEventInput
) => {
  const existingEvent = await prisma.event.findUnique({
    where: { id },
  });

  if (!existingEvent) {
    throw new EventServiceError("Event not found", 404);
  }

  // Seats already sold cannot be removed by reducing total capacity.
  const bookedSeats =
    existingEvent.totalSeats - existingEvent.availableSeats;

  const newTotalSeats = data.totalSeats ?? existingEvent.totalSeats;
  const newAvailableSeats =
    data.availableSeats ?? existingEvent.availableSeats;

  if (newTotalSeats < bookedSeats) {
    throw new EventServiceError(
      "Total seats cannot be lower than the number of booked seats",
      400
    );
  }

  if (newAvailableSeats > newTotalSeats - bookedSeats) {
    throw new EventServiceError(
      "Available seats cannot exceed the remaining capacity",
      400
    );
  }

  const updateData: Prisma.EventUpdateInput = {};

  if (data.eventCode !== undefined) updateData.eventCode = data.eventCode;
  if (data.name !== undefined) updateData.name = data.name;
  if (data.venue !== undefined) updateData.venue = data.venue;
  if (data.category !== undefined) updateData.category = data.category;

  if (data.dateTime !== undefined) {
    updateData.dateTime = new Date(data.dateTime);
  }

  if (data.ticketPrice !== undefined) {
    updateData.ticketPrice = new Prisma.Decimal(data.ticketPrice);
  }

  if (data.totalSeats !== undefined) {
    updateData.totalSeats = data.totalSeats;
  }

  if (data.availableSeats !== undefined) {
    updateData.availableSeats = data.availableSeats;
  }

  try {
    return await prisma.event.update({
      where: { id },
      data: updateData,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new EventServiceError("Event code already exists", 409);
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw new EventServiceError("Event not found", 404);
    }

    throw error;
  }
};

export const addEventSeats = async (id: string, seats: number) => {
  const result = await prisma.event.updateMany({
    where: { id },
    data: {
      totalSeats: {
        increment: seats,
      },
      availableSeats: {
        increment: seats,
      },
    },
  });

  if (result.count === 0) {
    throw new EventServiceError("Event not found", 404);
  }

  return prisma.event.findUniqueOrThrow({
    where: { id },
  });
};

export const deleteEvent = async (id: string) => {
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      bookings: {
        select: { id: true },
        take: 1,
      },
    },
  });

  if (!event) {
    throw new EventServiceError("Event not found", 404);
  }

  if (event.bookings.length > 0) {
    throw new EventServiceError(
      "Cannot delete an event that has bookings",
      409
    );
  }

  return prisma.event.delete({
    where: { id },
  });
};