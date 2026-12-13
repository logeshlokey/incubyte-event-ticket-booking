import "dotenv/config";

import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { randomUUID } from "crypto";

import app from "../app";
import { prisma } from "../config/database";
import { generateToken } from "../utils/jwt";

describe("Event Management API - TDD", () => {
  const adminToken = generateToken({
    userId: randomUUID(),
    role: "ADMIN",
  });

  const userToken = generateToken({
    userId: randomUUID(),
    role: "USER",
  });

  const eventCodePrefix = `TDD-${Date.now()}`;
  const eventCode = `${eventCodePrefix}-MAIN`;

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 30);

  const eventPayload = {
    eventCode,
    name: "TDD Technology Conference",
    venue: "Chennai Trade Centre",
    category: "Technology",
    dateTime: futureDate.toISOString(),
    ticketPrice: 500,
    totalSeats: 100,
    availableSeats: 100,
  };

  beforeAll(async () => {
    await prisma.event.deleteMany({
      where: {
        eventCode: {
          startsWith: eventCodePrefix,
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.event.deleteMany({
      where: {
        eventCode: {
          startsWith: eventCodePrefix,
        },
      },
    });

    await prisma.$disconnect();
  });

  // 1. CREATE EVENT

  it("should create an event when an admin sends valid data", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.eventCode).toBe(eventCode);
  });

  it("should reject event creation without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(eventPayload);

    expect(response.status).toBe(401);
  });

  it("should reject event creation by a normal user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        ...eventPayload,
        eventCode: `${eventCodePrefix}-USER`,
      });

    expect(response.status).toBe(403);
  });

  it("should reject duplicate event codes", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload);

    expect(response.status).toBe(409);
  });

  it("should reject invalid event data", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: `${eventCodePrefix}-INVALID`,
        name: "",
        venue: "",
        category: "",
        dateTime: "invalid-date",
        ticketPrice: -100,
        totalSeats: 0,
        availableSeats: 0,
      });

    expect(response.status).toBe(400);
  });

  // 2. LIST UPCOMING EVENTS

  it("should return upcoming events", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);

    const createdEvent = response.body.data.find(
      (event: { eventCode: string }) => event.eventCode === eventCode
    );

    expect(createdEvent).toBeDefined();
  });

  it("should return an event by ID", async () => {
    const event = await prisma.event.findUniqueOrThrow({
      where: { eventCode },
    });

    const response = await request(app).get(`/api/events/${event.id}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.id).toBe(event.id);
    expect(response.body.data.eventCode).toBe(eventCode);
    expect(response.body.data.name).toBe("TDD Technology Conference");
  });

  it("should return 404 when an event does not exist", async () => {
    const response = await request(app).get(
      `/api/events/${randomUUID()}`
    );

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Event not found");
  });

  // 3. SEARCH EVENTS

  it("should search events by name", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "TDD Technology Conference" });

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(
      response.body.data.some(
        (event: { eventCode: string }) => event.eventCode === eventCode
      )
    ).toBe(true);
  });

  it("should search events by venue and category", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        venue: "Chennai Trade Centre",
        category: "Technology",
      });

    expect(response.status).toBe(200);
    expect(
      response.body.data.some(
        (event: { eventCode: string }) => event.eventCode === eventCode
      )
    ).toBe(true);
  });

  it("should search events by date and price range", async () => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1);

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 60);

    const response = await request(app)
      .get("/api/events/search")
      .query({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        minPrice: 100,
        maxPrice: 1000,
      });

    expect(response.status).toBe(200);
    expect(
      response.body.data.some(
        (event: { eventCode: string }) => event.eventCode === eventCode
      )
    ).toBe(true);
  });

  // 4. UPDATE EVENT

  it("should update an event when requested by an admin", async () => {
    const response = await request(app)
      .put(`/api/events/${(
        await prisma.event.findUniqueOrThrow({
          where: { eventCode },
        })
      ).id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated TDD Technology Conference",
      });

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe(
      "Updated TDD Technology Conference"
    );
  });

  it("should reject event updates by a normal user", async () => {
    const event = await prisma.event.findUniqueOrThrow({
      where: { eventCode },
    });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(403);
  });

  it("should return 404 when updating a nonexistent event", async () => {
    const response = await request(app)
      .put(`/api/events/${randomUUID()}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Missing Event" });

    expect(response.status).toBe(404);
  });

  // 5. DELETE EVENT

  it("should reject event deletion by a normal user", async () => {
    const event = await prisma.event.findUniqueOrThrow({
      where: { eventCode },
    });

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(403);
  });

  it("should return 404 when deleting a nonexistent event", async () => {
    const response = await request(app)
      .delete(`/api/events/${randomUUID()}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
  });

  it("should delete an event when requested by an admin", async () => {
    const event = await prisma.event.findUniqueOrThrow({
      where: { eventCode },
    });

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});