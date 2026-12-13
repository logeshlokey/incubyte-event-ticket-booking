
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, LockKeyhole, Mail, Ticket } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
  const loggedInUser = await login(email.trim(), password);

  if (loggedInUser.role === "ADMIN") {
    navigate("/admin", { replace: true });
  } else {
    navigate("/dashboard", { replace: true });
  }
} catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unable to log in. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-indigo-700 p-12 text-white md:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500 opacity-50 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-blue-400 opacity-30 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-3">
              <Ticket size={27} />
            </div>
            <span className="text-xl font-bold tracking-wide">Evently</span>
          </div>

          <div className="relative">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-indigo-200">
              Your next experience starts here
            </p>
            <h1 className="text-4xl font-bold leading-tight">
              Discover events.
              <br />
              Book your moments.
            </h1>
            <p className="mt-6 max-w-sm leading-7 text-indigo-100">
              Find exciting events, reserve your tickets, and keep all your
              bookings in one place.
            </p>
          </div>

          <div className="relative flex items-center gap-2 text-sm text-indigo-200">
            <CalendarDays size={17} />
            <span>One place for every experience.</span>
          </div>
        </section>

        <section className="flex items-center px-7 py-12 sm:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-9 md:hidden">
              <div className="flex items-center gap-2 text-xl font-bold text-indigo-700">
                <Ticket size={25} />
                Evently
              </div>
            </div>

            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Welcome back
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your details to continue.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                  <Mail size={18} className="text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full py-3.5 text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                  <LockKeyhole size={18} className="text-slate-400" />
                  <input
                    id="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full py-3.5 text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
                Create account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
