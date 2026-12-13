import { Router } from "express";
import {
  addEventSeatsController,
  createEventController,
  deleteEventController,
  getUpcomingEventsController,
  getEventByIdController,
  searchEventsController,
  updateEventController,
} from "../controllers/event.controller";
import {
  addSeatsSchema,
  createEventSchema,
  updateEventSchema,
  validate,
} from "../validators/event.validator";
import {
  authenticate,
  authorizeAdmin,
} from "../middleware/auth.middleware";

const router = Router();

// Public routes
router.get("/search", searchEventsController);
router.get("/:id", getEventByIdController);
router.get("/", getUpcomingEventsController);

// Admin-only routes
router.post(
  "/",
  authenticate,
  authorizeAdmin,
  validate(createEventSchema),
  createEventController
);

router.put(
  "/:id",
  authenticate,
  authorizeAdmin,
  validate(updateEventSchema),
  updateEventController
);

router.post(
  "/:id/seats",
  authenticate,
  authorizeAdmin,
  validate(addSeatsSchema),
  addEventSeatsController
);

router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  deleteEventController
);

export default router;