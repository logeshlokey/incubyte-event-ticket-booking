import "dotenv/config";
import {
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  describe,
  it,
  expect,
} from "vitest";
import request from "supertest";
import { randomUUID } from "crypto";
import app from "../app";
import { prisma } from "../config/database";
import { generateToken } from "../utils/jwt";

describe("Booking API - TDD", () => {
  const uniqueId = randomUUID();

  let userId: string;
  let anotherUserId: string;
  let userToken: string;
  let anotherUserToken: string;
  let eventId: string;

  const eventCode = `BOOKING-TDD-${uniqueId}`;

  const createTestEvent = async (availableSeats = 5) => {
    const event = await prisma.event.create({
      data: {
        eventCode: `${eventCode}-${randomUUID()}`,
        name: "Booking TDD Conference",
        venue: "Chennai",
        category: "Technology",
        dateTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        ticketPrice: 500,
        totalSeats: 5,
        availableSeats,
      },
    });

    eventId = event.id;
    return event;
  };

  const createBooking = async (tickets = 2) => {
    return request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        eventId,
        tickets,
      });
  };

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        name: "Booking Test User",
        email: `booking-${uniqueId}@test.com`,
        password: "test-password-hash",
        role: "USER",
      },
    });

    const anotherUser = await prisma.user.create({
      data: {
        name: "Another Booking User",
        email: `another-${uniqueId}@test.com`,
        password: "test-password-hash",
        role: "USER",
      },
    });

    userId = user.id;
    anotherUserId = anotherUser.id;

    userToken = generateToken({
      userId,
      role: "USER",
    });

    anotherUserToken = generateToken({
      userId: anotherUserId,
      role: "USER",
    });
  });

  beforeEach(async () => {
    await createTestEvent();
  });

  afterEach(async () => {
    await prisma.booking.deleteMany({
      where: { eventId },
    });

    await prisma.event.deleteMany({
      where: { id: eventId },
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        userId: {
          in: [userId, anotherUserId],
        },
      },
    });

    await prisma.user.deleteMany({
      where: {
        id: {
          in: [userId, anotherUserId],
        },
      },
    });

    await prisma.$disconnect();
  });

  it("should create a booking for an authenticated user", async () => {
    const response = await createBooking(2);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.tickets).toBe(2);
    expect(response.body.data.status).toBe("CONFIRMED");
  });

  it("should reject booking without authentication", async () => {
    const response = await request(app)
      .post("/api/bookings")
      .send({ eventId, tickets: 1 });

    expect(response.status).toBe(401);
  });

  it("should reject booking with zero tickets", async () => {
    const response = await createBooking(0);

    expect(response.status).toBe(400);
  });

  it("should reject booking with a fractional ticket count", async () => {
    const response = await createBooking(1.5);

    expect(response.status).toBe(400);
  });

  it("should reject booking when requested tickets exceed available seats", async () => {
    const response = await createBooking(6);

    expect(response.status).toBe(409);
  });

  it("should reduce available seats after successful booking", async () => {
    const response = await createBooking(2);

    expect(response.status).toBe(201);

    const event = await prisma.event.findUniqueOrThrow({
      where: { id: eventId },
    });

    expect(event.availableSeats).toBe(3);
  });

  it("should reject booking for a past event", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: {
        dateTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    });

    const response = await createBooking(1);

    expect(response.status).toBe(400);
  });

  it("should record the ticket price and booking date", async () => {
    const response = await createBooking(2);

    expect(response.status).toBe(201);
    expect(Number(response.body.data.totalPrice)).toBe(1000);
    expect(response.body.data.bookedAt).toBeDefined();
  });

  it("should return bookings belonging to the authenticated user", async () => {
    await createBooking(2);

    const response = await request(app)
      .get("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(
      response.body.data.some(
        (booking: { eventId: string }) => booking.eventId === eventId
      )
    ).toBe(true);
  });

  it("should allow the booking owner to cancel before the event starts", async () => {
    const bookingResponse = await createBooking(2);
    const bookingId = bookingResponse.body.data.id;

    const response = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("CANCELLED");
  });

  it("should restore available seats after cancellation", async () => {
    const bookingResponse = await createBooking(2);
    const bookingId = bookingResponse.body.data.id;

    await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    const event = await prisma.event.findUniqueOrThrow({
      where: { id: eventId },
    });

    expect(event.availableSeats).toBe(5);
  });

  it("should reject cancellation by another user", async () => {
    const bookingResponse = await createBooking(2);
    const bookingId = bookingResponse.body.data.id;

    const response = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${anotherUserToken}`);

    expect(response.status).toBe(403);
  });

  it("should reject cancellation of an already cancelled booking", async () => {
    const bookingResponse = await createBooking(2);
    const bookingId = bookingResponse.body.data.id;

    await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    const response = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(409);
  });

  it("should reject cancellation after the event has started", async () => {
    const bookingResponse = await createBooking(2);
    const bookingId = bookingResponse.body.data.id;

    await prisma.event.update({
      where: { id: eventId },
      data: {
        dateTime: new Date(Date.now() - 60 * 60 * 1000),
      },
    });

    const response = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });

  it("should return 404 when cancelling a nonexistent booking", async () => {
    const response = await request(app)
      .patch(`/api/bookings/${randomUUID()}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(404);
  });
});