"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      router.push("/");
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      <div className="flex items-center justify-center bg-[#faf4f5] px-6 py-12 order-2 lg:order-1">
        <form className="w-full max-w-md" onSubmit={handleSubmit}>
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-primary">Create Account</h2>
            <p className="mt-1 text-neutral-600">Join thousands of food lovers</p>
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold text-neutral-800" htmlFor="register-name">
              Name
            </label>
            <input
              id="register-name"
              className="w-full rounded-lg border-2 border-neutral-200 px-4 py-3 outline-none focus:border-secondary"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
              autoComplete="name"
            />
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold text-neutral-800" htmlFor="register-email">
              Email Address
            </label>
            <input
              id="register-email"
              className="w-full rounded-lg border-2 border-neutral-200 px-4 py-3 outline-none focus:border-secondary"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="mb-6">
            <label className="mb-1 block text-sm font-semibold text-neutral-800" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              className="w-full rounded-lg border-2 border-neutral-200 px-4 py-3 outline-none focus:border-secondary"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-secondary py-3.5 font-semibold text-primary hover:brightness-110 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}

          <p className="mt-8 text-center text-sm text-neutral-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-secondary">
              Sign In
            </Link>
          </p>
        </form>
      </div>

      <div className="flex flex-col items-center justify-center bg-primary px-6 py-12 text-center text-white order-1 lg:order-2">
        <h1 className="font-miniver text-4xl">BiteBasket</h1>
        <p className="mt-2 text-secondary">Join our food community</p>
        <div className="relative mt-8 h-48 w-48 overflow-hidden rounded-full md:h-64 md:w-64">
          <Image
            src="https://cdn.dummyjson.com/recipe-images/3.webp"
            alt="Delicious food"
            fill
            className="object-cover"
            unoptimized
          />
        </div>
        <p className="mt-8 max-w-sm text-white/80">
          Share recipes. Save favorites. Cook with confidence.
        </p>
      </div>
    </div>
  );
}