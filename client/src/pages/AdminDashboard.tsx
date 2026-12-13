
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Ticket,
  CalendarDays,
  Users,
  Layers,
  MapPin,
  Clock,
  Search,
  X,
  Armchair,
  LayoutDashboard,
  Image as ImageIcon,
  LogOut,
} from "lucide-react";

import { getEvents } from "../services/eventService";
import {
  createAdminEvent,
  updateAdminEvent,
  deleteAdminEvent,
  addEventSeats,
  type EventInput,
} from "../services/adminEventService";

import type { Event } from "../types/event";
import { useAuth } from "../context/AuthContext";

const emptyForm: EventInput = {
  eventCode: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: 0,
  totalSeats: 1,
  availableSeats: 1,
};

const eventImages: Record<string, string> = {
  technology:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900",
  education:
    "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=900",
  business:
    "https://images.unsplash.com/photo-1511578314322-379afb476865?w=900",
  music:
    "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900",
  sports:
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900",
};

function getEventImage(category: string) {
  const key = category.toLowerCase();

  return (
    eventImages[key] ||
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900"
  );
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [events, setEvents] = useState<Event[]>([]);
  const [form, setForm] = useState<EventInput>(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [extraSeats, setExtraSeats] = useState<Record<string, string>>({});

  const loadEvents = useCallback(async () => {
    try {
      setEvents(await getEvents());
      setError("");
    } catch {
      setError("Unable to load events. Please try again.");
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  if (user?.role !== "ADMIN") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Access denied
          </h1>
          <p className="mt-2 text-slate-500">
            Administrator permissions are required.
          </p>
          <Link to="/dashboard" className="mt-5 inline-block text-indigo-600">
            Back to events
          </Link>
        </div>
      </main>
    );
  }

  const totalSeats = events.reduce(
    (sum, event) => sum + event.totalSeats,
    0
  );

  const availableSeats = events.reduce(
    (sum, event) => sum + event.availableSeats,
    0
  );

  const soldSeats = totalSeats - availableSeats;

  const categories = new Set(events.map((event) => event.category)).size;

  const filteredEvents = events.filter((event) =>
    `${event.name} ${event.eventCode} ${event.venue} ${event.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function updateField<K extends keyof EventInput>(
    key: K,
    value: EventInput[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
      ...(key === "totalSeats"
        ? { availableSeats: Number(value) }
        : {}),
    }));
  }

  function resetForm() {
    setEditingId("");
    setForm(emptyForm);
    setError("");
    setSuccess("");
  }

  function editEvent(event: Event) {
    setEditingId(event.id);

    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: new Date(event.dateTime).toISOString().slice(0, 16),
      ticketPrice: Number(event.ticketPrice),
      totalSeats: event.totalSeats,
      availableSeats: event.availableSeats,
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.dateTime || Number.isNaN(new Date(form.dateTime).getTime())) {
      setError("Please enter a valid event date and time.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload: EventInput = {
        ...form,
        eventCode: form.eventCode.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        totalSeats: Number(form.totalSeats),
        availableSeats: editingId
          ? Number(form.availableSeats)
          : Number(form.totalSeats),
      };

      if (editingId) {
        await updateAdminEvent(editingId, payload);
        setSuccess("Event updated successfully.");
      } else {
        await createAdminEvent(payload);
        setSuccess("Event created successfully.");
      }

      setForm(emptyForm);
      setEditingId("");

      await loadEvents();
    } catch (err) {
      const message = err as {
        response?: { data?: { message?: string } };
      };

      setError(message.response?.data?.message || "Unable to save event.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteAdminEvent(id);

      setSuccess("Event deleted successfully.");
      await loadEvents();
    } catch (err) {
      const message = err as {
        response?: { data?: { message?: string } };
      };

      setError(message.response?.data?.message || "Unable to delete event.");
    }
  }

  async function handleAddSeats(id: string) {
    const seats = Number(extraSeats[id]);

    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a valid number of additional seats.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      await addEventSeats(id, seats);

      setSuccess("Additional seats added successfully.");

      setExtraSeats((previous) => ({
        ...previous,
        [id]: "",
      }));

      await loadEvents();
    } catch (err) {
      const message = err as {
        response?: { data?: { message?: string } };
      };

      setError(message.response?.data?.message || "Unable to add seats.");
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F7FC] text-slate-800">
      {/* Top navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Ticket size={23} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                EventHub
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Management Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>

            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to events
        </Link>

        {/* Welcome banner */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#173B72] p-7 text-white shadow-sm sm:p-10">
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-blue-50">
              <LayoutDashboard size={14} />
              ADMINISTRATION
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome back, {user?.name?.split(" ")[0] || "Admin"}!
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100 sm:text-base">
              Manage your events, organize ticket inventory and keep
              everything running smoothly.
            </p>

            <button
              type="button"
              onClick={() => {
                resetForm();
                document
                  .getElementById("event-form")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
            >
              <Plus size={18} />
              Create new event
            </button>
          </div>

          <div className="absolute inset-y-0 right-0 hidden w-2/5 md:block">
            <img
              src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1000"
              alt="Professional event conference"
              className="h-full w-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-[#173B72]/40" />
          </div>
        </section>

        {/* Alerts */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
            <button onClick={() => setError("")} aria-label="Close error">
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
          >
            {success}
            <button onClick={() => setSuccess("")} aria-label="Close message">
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Events",
              value: events.length,
              icon: CalendarDays,
              color: "bg-blue-50 text-blue-600",
              accent: "border-blue-500",
            },
            {
              label: "Total Seats",
              value: totalSeats,
              icon: Armchair,
              color: "bg-violet-50 text-violet-600",
              accent: "border-violet-500",
            },
            {
              label: "Available Seats",
              value: availableSeats,
              icon: Ticket,
              color: "bg-emerald-50 text-emerald-600",
              accent: "border-emerald-500",
            },
            {
              label: "Seats Booked",
              value: soldSeats,
              icon: Users,
              color: "bg-orange-50 text-orange-600",
              accent: "border-orange-500",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.label}
                className={`rounded-2xl border border-slate-200 border-l-4 ${item.accent} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500">
                    {item.label}
                  </p>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-extrabold text-slate-900">
                  {item.value.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Current inventory overview
                </p>
              </article>
            );
          })}
        </section>

        {/* Categories overview */}
        <section className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Layers size={21} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                Event Categories
              </p>
              <p className="text-xs text-slate-500">
                Categories currently in your system
              </p>
            </div>
          </div>

          <p className="text-3xl font-extrabold text-slate-900">
            {categories.toString().padStart(2, "0")}
          </p>
        </section>

        {/* Create / Update form */}
        <section
          id="event-form"
          className="mb-12 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                {editingId ? <Pencil size={21} /> : <Plus size={22} />}
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {editingId ? "Update Event Details" : "Create New Event"}
                </h2>
                <p className="text-xs text-slate-500">
                  {editingId
                    ? "Modify the selected event information."
                    : "Add a new event to your platform."}
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <X size={16} />
                Cancel editing
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {([
                ["eventCode", "Event code", "text"],
                ["name", "Event name", "text"],
                ["venue", "Venue", "text"],
                ["category", "Category", "text"],
                ["dateTime", "Date and time", "datetime-local"],
                ["ticketPrice", "Ticket price (INR)", "number"],
                ["totalSeats", "Total seats", "number"],
              ] as const).map(([key, label, type]) => (
                <label
                  key={key}
                  className="block text-sm font-semibold text-slate-700"
                >
                  {label}

                  <input
                    required
                    type={type}
                    min={
                      type === "number"
                        ? key === "ticketPrice" ? 0 : 1
                        : undefined
                    }
                    step={key === "ticketPrice" ? "0.01" : "1"}
                    value={form[key]}
                    onChange={(e) => {
                      const value =
                        type === "number"
                          ? Number(e.target.value)
                          : e.target.value;

                      updateField(key, value as never);
                    }}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  />
                </label>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  "Saving..."
                ) : (
                  <>
                    <Plus size={18} />
                    {editingId ? "Save Changes" : "Create Event"}
                  </>
                )}
              </button>

              {!editingId && (
                <button
                  type="button"
                  onClick={() => setForm(emptyForm)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Clear form
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Event management */}
        <section>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Manage Events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage all events on your platform.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          {pageLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading events...
              </p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <ImageIcon size={28} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-800">
                {search ? "No matching events" : "No events yet"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {search
                  ? "Try searching with another name or category."
                  : "Create your first event to get started."}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredEvents.map((event) => {
                const percentage =
                  event.totalSeats > 0
                    ? Math.round(
                        ((event.totalSeats - event.availableSeats) /
                          event.totalSeats) *
                          100
                      )
                    : 0;

                return (
                  <article
                    key={event.id}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-48 overflow-hidden bg-slate-100">
                      <img
                        src={getEventImage(event.category)}
                        alt={event.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <span className="absolute left-4 top-4 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-blue-700 shadow-sm">
                        {event.category}
                      </span>

                      <span className="absolute right-4 top-4 rounded-lg bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-white">
                        {event.eventCode}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className="line-clamp-1 text-lg font-extrabold text-slate-900">
                        {event.name}
                      </h3>

                      <div className="mt-4 space-y-3 text-sm text-slate-500">
                        <p className="flex items-center gap-2">
                          <MapPin size={16} className="shrink-0 text-blue-600" />
                          <span className="line-clamp-1">{event.venue}</span>
                        </p>

                        <p className="flex items-center gap-2">
                          <CalendarDays size={16} className="shrink-0 text-violet-600" />
                          {formatDate(event.dateTime)}
                        </p>

                        <p className="flex items-center gap-2">
                          <Clock size={16} className="shrink-0 text-orange-600" />
                          {formatTime(event.dateTime)}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs font-medium text-slate-400">
                            Ticket price
                          </p>
                          <p className="mt-1 text-lg font-extrabold text-slate-900">
                            ₹{Number(event.ticketPrice).toLocaleString("en-IN")}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs font-medium text-slate-400">
                            Seats available
                          </p>
                          <p className="mt-1 text-lg font-extrabold text-emerald-600">
                            {event.availableSeats}
                            <span className="text-sm font-medium text-slate-400">
                              /{event.totalSeats}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="mb-2 flex justify-between text-xs font-semibold">
                          <span className="text-slate-500">Tickets booked</span>
                          <span className="text-blue-600">{percentage}%</span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => editEvent(event)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDelete(event.id)}
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>

                      <div className="mt-4 border-t border-slate-100 pt-4">
                        <label className="mb-2 block text-xs font-bold text-slate-600">
                          Add additional seats
                        </label>

                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            placeholder="Number of seats"
                            value={extraSeats[event.id] || ""}
                            onChange={(e) =>
                              setExtraSeats((previous) => ({
                                ...previous,
                                [event.id]: e.target.value,
                              }))
                            }
                            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                          />

                          <button
                            type="button"
                            onClick={() => void handleAddSeats(event.id)}
                            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-14 border-t border-slate-200 py-6 text-center">
          <p className="text-sm font-medium text-slate-500">
            EventHub Admin Portal
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Event management made simple.
          </p>
        </footer>
      </div>
    </main>
  );
}
