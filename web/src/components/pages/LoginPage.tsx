"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.push("/");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      <div className="flex flex-col items-center justify-center bg-primary px-6 py-12 text-center text-white">
        <h1 className="font-miniver text-4xl">BiteBasket</h1>
        <p className="mt-2 text-secondary">Discover. Cook. Enjoy.</p>
        <div className="relative mt-8 h-48 w-48 overflow-hidden rounded-full md:h-64 md:w-64">
          <Image
            src="https://cdn.dummyjson.com/recipe-images/1.webp"
            alt="Delicious food"
            fill
            className="object-cover"
            unoptimized
          />
        </div>
        <p className="mt-8 max-w-sm italic text-white/80">
          &quot;The secret ingredient is always love.&quot;
        </p>
      </div>

      <div className="flex items-center justify-center bg-[#faf4f5] px-6 py-12">
        <form className="w-full max-w-md" onSubmit={handleSubmit}>
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-primary">Welcome Back</h2>
            <p className="mt-1 text-neutral-600">Sign in to your account</p>
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold text-neutral-800" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              className="w-full rounded-lg border-2 border-neutral-200 px-4 py-3 outline-none focus:border-secondary"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="mb-6">
            <label className="mb-1 block text-sm font-semibold text-neutral-800" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              className="w-full rounded-lg border-2 border-neutral-200 px-4 py-3 outline-none focus:border-secondary"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-secondary py-3.5 font-semibold text-primary hover:brightness-110 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}

          <div className="my-8 flex items-center gap-3">
            <div className="h-px flex-1 bg-neutral-300" />
            <span className="text-sm text-neutral-500">or</span>
            <div className="h-px flex-1 bg-neutral-300" />
          </div>

          <p className="text-center text-sm text-neutral-600">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-secondary">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}