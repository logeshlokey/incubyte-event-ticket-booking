import { Router } from "express";
import {
  cancelBookingController,
  createBookingController,
  getUserBookingsController,
} from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validateBooking } from "../validators/booking.validator";

const router = Router();

// All booking operations require authentication.
router.post(
  "/",
  authenticate,
  validateBooking,
  createBookingController
);

router.get(
  "/",
  authenticate,
  getUserBookingsController
);

router.patch(
  "/:id/cancel",
  authenticate,
  cancelBookingController
);

export default router;