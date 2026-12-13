
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import type { Event } from "../types/event";

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const eventDate = new Date(event.dateTime);
  const formattedDate = eventDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const formattedTime = eventDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const price = Number(event.ticketPrice);

  return (
    <Link
      to={`/events/${event.id}`}
      className="block rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
      aria-label={`View details for ${event.name}`}
    >
      <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {event.category}
          </span>
          <span className="text-xs font-medium text-slate-400">
            {event.eventCode}
          </span>
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-900 transition group-hover:text-indigo-700">
          {event.name}
        </h2>

        <div className="mt-4 space-y-3 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <CalendarDays size={17} className="shrink-0 text-indigo-500" />
            <span>{formattedDate} · {formattedTime}</span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin size={17} className="shrink-0 text-indigo-500" />
            <span>{event.venue}</span>
          </div>

          <div className="flex items-center gap-2">
            <Ticket size={17} className="shrink-0 text-indigo-500" />
            <span>{event.availableSeats} seats available</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Ticket price</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {Number.isFinite(price)
                ? new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                  }).format(price)
                : "Price unavailable"}
            </p>
          </div>

          <span
            className={`rounded-lg px-3 py-2 text-xs font-semibold ${
              event.availableSeats > 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {event.availableSeats > 0 ? "Available" : "Sold out"}
          </span>
        </div>

        <p className="mt-4 text-sm font-semibold text-indigo-600">
          View event details →
        </p>
      </article>
    </Link>
  );
}
