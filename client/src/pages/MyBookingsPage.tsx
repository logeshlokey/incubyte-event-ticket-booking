
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Ticket,
  XCircle,
  MapPin,
  Clock3,
  CheckCircle2,
  ClipboardList,
  CalendarCheck,
  Ban,
  RefreshCw,
} from "lucide-react";

import {
  getMyBookings,
  cancelBooking,
} from "../services/myBookingService";

import type { Booking } from "../services/bookingService";
import type { Event } from "../types/event";

interface BookingWithEvent extends Booking {
  event?: Event;
}

type BookingFilter = "ALL" | "UPCOMING" | "CANCELLED" | "COMPLETED";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [activeFilter, setActiveFilter] = useState<BookingFilter>("ALL");

  const loadBookings = useCallback(async () => {
    try {
      setError("");

      const data = await getMyBookings();

      // The backend already returns each booking with its event.
      setBookings(data as BookingWithEvent[]);
    } catch {
      setError("Unable to load your bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handleCancel(id: string) {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      setCancellingId(id);
      setError("");

      await cancelBooking(id);
      await loadBookings();
    } catch (err) {
      const message = err as {
        response?: { data?: { message?: string } };
      };

      setError(
        message.response?.data?.message || "Cancellation failed."
      );
    } finally {
      setCancellingId("");
    }
  }

  const formatPrice = (value: number | string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value));

  const formatDate = (value: string | Date) =>
    new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatDateTime = (value: string | Date) =>
    new Date(value).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  const isUpcoming = (booking: BookingWithEvent) =>
    booking.status === "CONFIRMED" &&
    booking.event !== undefined &&
    new Date(booking.event.dateTime) > new Date();

  const isCompleted = (booking: BookingWithEvent) =>
    booking.status === "CONFIRMED" &&
    booking.event !== undefined &&
    new Date(booking.event.dateTime) <= new Date();

  const upcomingCount = bookings.filter(isUpcoming).length;
  const cancelledCount = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  ).length;
  const completedCount = bookings.filter(isCompleted).length;

  const filteredBookings = bookings.filter((booking) => {
    switch (activeFilter) {
      case "UPCOMING":
        return isUpcoming(booking);
      case "CANCELLED":
        return booking.status === "CANCELLED";
      case "COMPLETED":
        return isCompleted(booking);
      default:
        return true;
    }
  });

  const filters: {
    label: string;
    value: BookingFilter;
    count: number;
  }[] = [
    { label: "All bookings", value: "ALL", count: bookings.length },
    { label: "Upcoming", value: "UPCOMING", count: upcomingCount },
    { label: "Completed", value: "COMPLETED", count: completedCount },
    { label: "Cancelled", value: "CANCELLED", count: cancelledCount },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft size={18} />
            Back to events
          </Link>

          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-indigo-600 p-2 text-white">
              <Ticket size={20} />
            </div>
            <span className="text-lg font-bold text-slate-900">
              Evently
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 lg:px-8">

        {/* Page heading */}
        <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Your event activity
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              My Bookings
            </h1>

            <p className="mt-2 text-slate-500">
              All your registered events and ticket details in one place.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <CalendarDays size={17} />
            Explore Events
          </Link>
        </section>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              onClick={() => void loadBookings()}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total bookings
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {bookings.length}
                </p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <ClipboardList size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Upcoming events
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {upcomingCount}
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <CalendarCheck size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Completed
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {completedCount}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CheckCircle2 size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Cancelled
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {cancelledCount}
                </p>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <Ban size={23} />
              </div>
            </div>
          </div>
        </section>

        {/* Booking filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  activeFilter === filter.value
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                {filter.label}
                <span className="ml-2 opacity-75">
                  {filter.count}
                </span>
              </button>
            ))}

            <button
              onClick={() => void loadBookings()}
              disabled={loading}
              className="ml-auto inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
        </section>

        {/* Booking list */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              {activeFilter === "ALL"
                ? "All registered events"
                : `${filters.find((item) => item.value === activeFilter)?.label} events`}
            </h2>

            <span className="text-sm text-slate-500">
              {filteredBookings.length} booking(s)
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your bookings...
              </p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <Ticket size={30} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                {bookings.length === 0
                  ? "No bookings yet"
                  : "No bookings in this category"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {bookings.length === 0
                  ? "You haven't registered for any events yet. Discover exciting events and reserve your tickets."
                  : "Try selecting another booking category to see your registered events."}
              </p>

              <Link
                to="/dashboard"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <CalendarDays size={17} />
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredBookings.map((booking) => {
                const event = booking.event;
                const isCancelled = booking.status === "CANCELLED";
                const canCancel = isUpcoming(booking);

                return (
                  <article
                    key={booking.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Card top */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Ticket size={17} className="text-indigo-600" />
                        <span className="text-sm font-semibold text-slate-700">
                          Event Ticket
                        </span>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          isCancelled
                            ? "bg-red-50 text-red-700"
                            : canCancel
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isCancelled
                          ? "CANCELLED"
                          : canCancel
                            ? "CONFIRMED"
                            : "COMPLETED"}
                      </span>
                    </div>

                    <div className="p-5">
                      {event ? (
                        <>
                          <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                {event.category}
                              </p>

                              <h3 className="mt-2 text-xl font-bold text-slate-900">
                                {event.name}
                              </h3>

                              <p className="mt-1 text-xs text-slate-400">
                                Event code: {event.eventCode}
                              </p>
                            </div>

                            <div className="shrink-0 rounded-xl bg-indigo-50 p-3 text-indigo-600">
                              <CalendarDays size={23} />
                            </div>
                          </div>

                          <div className="space-y-3 rounded-xl bg-slate-50 p-4">
                            <div className="flex items-start gap-3 text-sm text-slate-600">
                              <CalendarDays size={17} className="mt-0.5 shrink-0 text-indigo-500" />
                              <div>
                                <p className="font-semibold text-slate-800">
                                  Event date
                                </p>
                                <p className="mt-0.5">
                                  {formatDateTime(event.dateTime)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3 text-sm text-slate-600">
                              <MapPin size={17} className="mt-0.5 shrink-0 text-indigo-500" />
                              <div>
                                <p className="font-semibold text-slate-800">
                                  Venue
                                </p>
                                <p className="mt-0.5">{event.venue}</p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3 text-sm text-slate-600">
                              <Clock3 size={17} className="mt-0.5 shrink-0 text-indigo-500" />
                              <div>
                                <p className="font-semibold text-slate-800">
                                  Booked on
                                </p>
                                <p className="mt-0.5">
                                  {booking.bookedAt
                                    ? formatDate(booking.bookedAt)
                                    : "Booking date unavailable"}
                                </p>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                          Event details are currently unavailable.
                        </div>
                      )}

                      {/* Ticket and payment details */}
                      <div className="mt-5 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            Tickets booked
                          </p>
                          <p className="mt-1 text-xl font-bold text-slate-900">
                            {booking.tickets}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            Total amount
                          </p>
                          <p className="mt-1 text-xl font-bold text-indigo-700">
                            {formatPrice(booking.totalPrice)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-full truncate text-xs text-slate-400">
                          Booking ID: {booking.id}
                        </p>

                        {canCancel && (
                          <button
                            onClick={() => void handleCancel(booking.id)}
                            disabled={cancellingId === booking.id}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <XCircle size={16} />
                            {cancellingId === booking.id
                              ? "Cancelling..."
                              : "Cancel booking"}
                          </button>
                        )}

                        {isCancelled && (
                          <span className="text-xs font-medium text-red-600">
                            This booking has been cancelled.
                          </span>
                        )}

                        {!isCancelled && !canCancel && (
                          <span className="text-xs font-medium text-slate-500">
                            Event completed
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
