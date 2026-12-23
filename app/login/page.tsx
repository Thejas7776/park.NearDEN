
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      // Redirect to the page requested before login.
      const params = new URLSearchParams(window.location.search);
      const requestedPath = params.get("next");

      // Prevent external redirects.
      const redirectPath =
        requestedPath &&
        requestedPath.startsWith("/") &&
        !requestedPath.startsWith("//")
          ? requestedPath
          : "/dashboard";

      router.push(redirectPath);
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F5F6F7] px-4 py-8 sm:px-5 sm:py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#DCE0E4] bg-white p-6 shadow-sm sm:p-8">
        <Link
          href="/"
          className="text-2xl font-black tracking-tight text-[#15191F]"
        >
          PARKNEAR<span className="text-[#C58B60]">.</span>
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-[#15191F]">
          Welcome back
        </h1>

        <p className="mt-2 text-sm text-[#68717D]">
          Log in to find parking or manage your parking space.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-[#15191F]"
            >
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-[#DCE0E4] px-4 py-3 text-sm outline-none focus:border-[#C58B60]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-[#15191F]"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-[#DCE0E4] px-4 py-3 text-sm outline-none focus:border-[#C58B60]"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#15191F] px-5 py-3 font-semibold text-white transition hover:bg-[#303740] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#68717D]">
          Dont have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#C58B60] hover:underline"
          >
            Create an account
          </Link>
        </p>

        <Link
          href="/"
          className="mt-5 block text-center text-sm text-[#68717D] hover:underline"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
