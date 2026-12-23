
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed. Please try again.");
        return;
      }

      router.push("/dashboard");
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
          Create your account
        </h1>

        <p className="mt-2 text-sm text-[#68717D]">
          Join park.NearDEN and make parking easier in Mysuru.
        </p>

        <form onSubmit={handleRegister} className="mt-8 space-y-5">
          <div>
            <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-[#15191F]">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-lg border border-[#DCE0E4] px-4 py-3 text-sm outline-none focus:border-[#C58B60]"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#15191F]">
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
            <label htmlFor="phone" className="mb-2 block text-sm font-medium text-[#15191F]">
              Phone number (optional)
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Enter your phone number"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="w-full rounded-lg border border-[#DCE0E4] px-4 py-3 text-sm outline-none focus:border-[#C58B60]"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#15191F]">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              placeholder="At least 12 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-[#DCE0E4] px-4 py-3 text-sm outline-none focus:border-[#C58B60]"
            />
            <p className="mt-1 text-xs text-[#68717D]">
              Use at least 12 characters.
            </p>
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
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#68717D]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#C58B60] hover:underline"
          >
            Log in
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
