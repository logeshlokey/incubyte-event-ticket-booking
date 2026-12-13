# TDD and Testing Prompts

## Prompt 1 – Test-Driven Development

I need to follow Test-Driven Development for my Event Ticket Booking System.

Explain the Red-Green-Refactor approach and guide me through implementing features by writing tests before implementation.

Do not skip the testing phase.

## Prompt 2 – Backend API Tests

Write backend API test cases using Vitest and Supertest.

Cover:
- Authentication
- Event creation
- Event retrieval
- Event updating
- Event deletion
- Booking creation
- Seat availability
- Booking cancellation
- Authorization
- Validation errors

Include positive and negative test cases.

## Prompt 3 – Booking Business Logic Tests

Create test cases for booking business rules.

Verify that:
- Users cannot book more tickets than available seats.
- Users cannot book events that have already started.
- Booking reduces available seats.
- Users can view only their own bookings.
- Users cannot cancel another user's booking.
- Cancelled bookings cannot be cancelled again.
- Cancellation restores the available seats.

## Prompt 4 – Frontend Tests

Help me write frontend tests using Vitest and React Testing Library.

Test authentication context, user interactions, form validation, navigation, and booking-related components.

## Prompt 5 – Test Execution

Help me run all backend and frontend tests, identify failures, fix the underlying issues, and verify that all tests pass.