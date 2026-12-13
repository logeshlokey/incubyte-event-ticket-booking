
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Ticket,
  CheckCircle2,
} from "lucide-react";
import { getEventById } from "../services/eventDetailsService";
import { createBooking } from "../services/bookingService";
import type { Event } from "../types/event";
import type { Booking } from "../services/bookingService";

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return (
    err.response?.data?.message ||
    err.message ||
    "Something went wrong. Please try again."
  );
}

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<Event | null>(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      if (!id) {
        setError("Invalid event.");
        setLoading(false);
        return;
      }

      try {
        const data = await getEventById(id);
        if (active) setEvent(data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvent();

    return () => {
      active = false;
    };
  }, [id]);

  const price = Number(event?.ticketPrice ?? 0);
  const totalPrice = price * tickets;

  const formattedPrice = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  async function handleBooking() {
    if (!event || tickets < 1 || tickets > event.availableSeats) return;

    setBookingLoading(true);
    setError("");

    try {
      const result = await createBooking(event.id, tickets);
      setBooking(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-medium text-slate-600">Loading event details...</p>
      </main>
    );
  }

  if (error && !event) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6">
        <p className="text-lg font-semibold text-red-600">{error}</p>
        <Link to="/dashboard" className="font-semibold text-indigo-600">
          Back to events
        </Link>
      </main>
    );
  }

  if (!event) return null;

  const date = new Date(event.dateTime);
  const soldOut = event.availableSeats <= 0;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/dashboard"
          className="mb-7 inline-flex items-center gap-2 font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to events
        </Link>

        {booking ? (
          <section className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <CheckCircle2
              size={64}
              className="mx-auto mb-5 text-emerald-500"
            />
            <h1 className="text-3xl font-bold text-slate-900">
              Booking Confirmed!
            </h1>
            <p className="mt-3 text-slate-600">
              Your tickets for {event.name} have been booked successfully.
            </p>

            <div className="mx-auto mt-7 max-w-md rounded-xl bg-slate-50 p-5 text-left">
              <p className="text-sm text-slate-500">Booking ID</p>
              <p className="break-all font-semibold text-slate-900">
                {booking.id}
              </p>
              <p className="mt-4 text-sm text-slate-500">Tickets</p>
              <p className="font-semibold">{booking.tickets}</p>
              <p className="mt-4 text-sm text-slate-500">Total paid</p>
              <p className="text-xl font-bold text-indigo-700">
                {formattedPrice(Number(booking.totalPrice))}
              </p>
            </div>

            <button
              onClick={() => navigate("/bookings")}
              className="mt-7 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              View My Bookings
            </button>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-indigo-50 px-4 py-1.5 text-sm font-semibold text-indigo-700">
                  {event.category}
                </span>
                <span className="text-sm text-slate-400">
                  {event.eventCode}
                </span>
              </div>

              <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
                {event.name}
              </h1>

              <div className="mt-8 space-y-5">
                <div className="flex items-center gap-4">
                  <CalendarDays className="text-indigo-600" size={22} />
                  <div>
                    <p className="text-sm text-slate-400">Date and time</p>
                    <p className="font-semibold text-slate-800">
                      {date.toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                      {" · "}
                      {date.toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <MapPin className="text-indigo-600" size={22} />
                  <div>
                    <p className="text-sm text-slate-400">Venue</p>
                    <p className="font-semibold text-slate-800">
                      {event.venue}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Ticket className="text-indigo-600" size={22} />
                  <div>
                    <p className="text-sm text-slate-400">Available seats</p>
                    <p className="font-semibold text-slate-800">
                      {event.availableSeats} / {event.totalSeats}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-9 border-t border-slate-100 pt-7">
                <h2 className="text-lg font-bold text-slate-900">
                  Event information
                </h2>
                <p className="mt-3 leading-7 text-slate-600">
                  Join us at {event.name}, taking place at {event.venue}.
                  Reserve your tickets now while seats are available.
                </p>
              </div>
            </section>

            <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                Book your tickets
              </h2>

              <p className="mt-5 text-sm text-slate-500">Price per ticket</p>
              <p className="text-3xl font-bold text-indigo-700">
                {formattedPrice(price)}
              </p>

              <div className="mt-7">
                <label
                  htmlFor="ticketQuantity"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Number of tickets
                </label>
                <select
                  id="ticketQuantity"
                  value={tickets}
                  disabled={soldOut || bookingLoading}
                  onChange={(e) => setTickets(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  {Array.from(
                    { length: Math.min(event.availableSeats, 10) },
                    (_, index) => index + 1
                  ).map((quantity) => (
                    <option key={quantity} value={quantity}>
                      {quantity} {quantity === 1 ? "Ticket" : "Tickets"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                <span className="font-medium text-slate-600">
                  Total amount
                </span>
                <span className="text-xl font-bold text-slate-900">
                  {formattedPrice(totalPrice)}
                </span>
              </div>

              {error && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                onClick={handleBooking}
                disabled={soldOut || bookingLoading}
                className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {soldOut
                  ? "Sold Out"
                  : bookingLoading
                    ? "Booking..."
                    : "Confirm Booking"}
              </button>

              <p className="mt-4 text-center text-xs text-slate-400">
                Your booking is subject to server-side availability checks.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
