
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Search,
  SlidersHorizontal,
  Ticket,
  X,
  LogOut,
  Settings,
  ClipboardList,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getEvents } from "../services/eventService";
import type { Event, EventFilters } from "../types/event";
import EventCard from "../components/EventCard";

export default function EventsPage() {
  const { user, logout } = useAuth();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState<EventFilters>({
    name: "",
    venue: "",
    category: "",
    startDate: "",
    endDate: "",
    minPrice: undefined,
    maxPrice: undefined,
  });

  const loadEvents = useCallback(async (searchFilters?: EventFilters) => {
    setLoading(true);
    setError("");

    try {
      const result = await getEvents(searchFilters);
      setEvents(result);
    } catch {
      setError(
        "Unable to load events. Please check your backend connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const activeFilters: EventFilters = {};

    if (filters.name?.trim()) {
      activeFilters.name = filters.name.trim();
    }

    if (filters.venue?.trim()) {
      activeFilters.venue = filters.venue.trim();
    }

    if (filters.category) {
      activeFilters.category = filters.category;
    }

    if (filters.startDate) {
      activeFilters.startDate = new Date(
        filters.startDate
      ).toISOString();
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999);
      activeFilters.endDate = endDate.toISOString();
    }

    if (filters.minPrice !== undefined) {
      activeFilters.minPrice = filters.minPrice;
    }

    if (filters.maxPrice !== undefined) {
      activeFilters.maxPrice = filters.maxPrice;
    }

    void loadEvents(activeFilters);
  };

  const clearFilters = () => {
    setFilters({
      name: "",
      venue: "",
      category: "",
      startDate: "",
      endDate: "",
      minPrice: undefined,
      maxPrice: undefined,
    });

    void loadEvents();
  };

  const updateFilter = (field: keyof EventFilters, value: string) => {
    setFilters((previous) => ({
      ...previous,
      [field]:
        field === "minPrice" || field === "maxPrice"
          ? value === ""
            ? undefined
            : Number(value)
          : value,
    }));
  };

  const categories = [
    ...new Set(events.map((event) => event.category)),
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">

          {/* Brand */}
          <Link to="/dashboard" className="flex shrink-0 items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2.5 text-white shadow-sm">
              <Ticket size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Evently
              </h1>
              <p className="text-xs text-slate-500">
                Event booking platform
              </p>
            </div>
          </Link>

          {/* Navigation Actions */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* User Details */}
            <div className="hidden border-r border-slate-200 pr-4 text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-slate-500">
                {user?.role === "ADMIN" ? "Administrator" : "Event Explorer"}
              </p>
            </div>

            {/* My Bookings - Visible to everyone */}
            <Link
              to="/bookings"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100 sm:px-4"
            >
              <ClipboardList size={17} />
              <span className="hidden sm:inline">My Bookings</span>
            </Link>

            {/* Admin Dashboard - Only for Admin */}
            {user?.role === "ADMIN" && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:px-4"
              >
                <Settings size={17} />
                <span className="hidden sm:inline">Manage Events</span>
              </Link>
            )}

            {/* Sign Out */}
            <button
              onClick={() => void logout()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 lg:px-8">

        {/* Welcome Section */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center md:p-8">

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                <Sparkles size={14} />
                DISCOVER EXPERIENCES
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                Welcome, {user?.name?.split(" ")[0] || "there"}!
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 md:text-base">
                Discover exciting experiences, explore upcoming events
                and reserve your tickets with ease.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-xl bg-slate-50 px-5 py-4 ring-1 ring-slate-200">
              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                <CalendarDays size={24} />
              </div>

              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {events.length}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  Events available
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Navigation */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <Link
            to="/bookings"
            className="group flex items-center justify-between rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 transition group-hover:bg-indigo-100">
                <Ticket size={24} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  My Registered Events
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  View your tickets and booking details
                </p>
              </div>
            </div>

            <span className="text-xl text-indigo-500 transition group-hover:translate-x-1">
              →
            </span>
          </Link>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CalendarDays size={24} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Explore Upcoming Events
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Find events that match your interests
              </p>
            </div>
          </div>
        </section>

        {/* Search and Filters */}
        <section className="mb-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <SlidersHorizontal size={19} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Search and filters
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Find events based on your preferences
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <div>
                <label
                  htmlFor="event-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Event name
                </label>

                <input
                  id="event-name"
                  value={filters.name ?? ""}
                  onChange={(event) =>
                    updateFilter("name", event.target.value)
                  }
                  placeholder="Search event name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="venue"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Venue
                </label>

                <input
                  id="venue"
                  value={filters.venue ?? ""}
                  onChange={(event) =>
                    updateFilter("venue", event.target.value)
                  }
                  placeholder="Search location"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Category
                </label>

                <select
                  id="category"
                  value={filters.category ?? ""}
                  onChange={(event) =>
                    updateFilter("category", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">All categories</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="start-date"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  From date
                </label>

                <input
                  id="start-date"
                  type="date"
                  value={filters.startDate ?? ""}
                  onChange={(event) =>
                    updateFilter("startDate", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="end-date"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  To date
                </label>

                <input
                  id="end-date"
                  type="date"
                  min={filters.startDate || undefined}
                  value={filters.endDate ?? ""}
                  onChange={(event) =>
                    updateFilter("endDate", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="min-price"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Min price
                  </label>

                  <input
                    id="min-price"
                    type="number"
                    min="0"
                    value={filters.minPrice ?? ""}
                    onChange={(event) =>
                      updateFilter("minPrice", event.target.value)
                    }
                    placeholder="₹ 0"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="max-price"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Max price
                  </label>

                  <input
                    id="max-price"
                    type="number"
                    min="0"
                    value={filters.maxPrice ?? ""}
                    onChange={(event) =>
                      updateFilter("maxPrice", event.target.value)
                    }
                    placeholder="₹ 5000"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Search size={17} />
                Search events
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <X size={17} />
                Clear filters
              </button>
            </div>
          </form>
        </section>

        {/* Events Listing */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Upcoming Events
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Browse and discover your next experience.
              </p>
            </div>

            <span className="text-sm font-medium text-slate-500">
              {events.length} event(s) found
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading events...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="font-medium text-red-700">{error}</p>

              <button
                onClick={() => void loadEvents()}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <Ticket size={35} className="mx-auto text-slate-300" />

              <h4 className="mt-4 font-semibold text-slate-800">
                No events found
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search filters.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-slate-200 py-6 text-center">
          <p className="text-xs text-slate-400">
            Evently — Discover, book and experience events.
          </p>
        </footer>
      </div>
    </main>
  );
}
