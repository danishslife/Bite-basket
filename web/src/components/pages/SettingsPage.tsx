"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { CookAvatar } from "@/components/CookAvatar";
import {
  avatarUploadEnabled,
  uploadAvatarPhoto,
} from "@/lib/cloudinaryUpload";
import type { User } from "@/types";

const fieldClass =
  "w-full rounded-lg border-2 border-neutral-200 px-4 py-3 outline-none focus:border-secondary";
const labelClass = "mb-1 block text-sm font-semibold text-neutral-800";

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nameMessage, setNameMessage] = useState("");
  const [nameError, setNameError] = useState("");
  const [nameLoading, setNameLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const [avatarError, setAvatarError] = useState("");

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName || user.name.split(/\s+/)[0] || "");
    setLastName(
      user.lastName || user.name.split(/\s+/).slice(1).join(" ") || "",
    );
  }, [user]);

  if (!user) return null;

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    setNameError("");
    setNameMessage("");
    const trimmedFirst = firstName.trim();
    if (!trimmedFirst) {
      setNameError("First name is required.");
      return;
    }
    setNameLoading(true);
    try {
      await api.put<User>("/auth/profile", {
        firstName: trimmedFirst,
        lastName: lastName.trim(),
      });
      await refreshUser();
      setNameMessage("Name updated.");
    } catch {
      setNameError("Could not update your name. Please try again.");
    } finally {
      setNameLoading(false);
    }
  };

  const saveAvatar = async (url: string) => {
    setAvatarError("");
    setAvatarMessage("");
    try {
      await api.put<User>("/auth/profile", { avatar: url });
      await refreshUser();
      setAvatarMessage(url ? "Photo updated." : "Photo removed.");
    } catch {
      setAvatarError("Could not save your photo. Please try again.");
    }
  };

  const onAvatarFile = async (file: File | undefined) => {
    if (!file) return;
    setAvatarError("");
    setAvatarMessage("");
    setAvatarUploading(true);
    try {
      const url = await uploadAvatarPhoto(file);
      await saveAvatar(url);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setAvatarUploading(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordMessage("");
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    setPasswordLoading(true);
    try {
      await api.put("/auth/profile", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password updated.");
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setPasswordError(
        status === 401
          ? "Current password is incorrect."
          : "Could not update your password. Please try again.",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
        Account
      </p>
      <h1 className="mt-1 text-3xl font-bold text-primary">Settings</h1>
      <p className="mt-2 text-neutral-600">
        Update your photo, how your name appears on BiteBasket, and your password.
      </p>

      <section className="mt-10 rounded-2xl bg-[#faf4f5] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-primary">Profile photo</h2>
        <p className="mt-1 text-sm text-neutral-600">
          This shows on your kitchen and on the public cook page other people see.
        </p>
        <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <CookAvatar name={user.name} avatar={user.avatar} size="lg" />
          {avatarUploadEnabled && (
            <div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="sr-only"
                onChange={(e) => onAvatarFile(e.target.files?.[0])}
              />
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-primary hover:brightness-110 disabled:opacity-60"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={avatarUploading}
                >
                  {avatarUploading
                    ? "Uploading..."
                    : user.avatar
                      ? "Change photo"
                      : "Upload a photo"}
                </button>
                {user.avatar && (
                  <button
                    type="button"
                    className="rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary disabled:opacity-60"
                    onClick={() => saveAvatar("")}
                    disabled={avatarUploading}
                  >
                    Remove photo
                  </button>
                )}
              </div>
              <p className="mt-2 text-xs text-neutral-500">
                JPG, PNG, WEBP, GIF, or AVIF · up to 8 MB
              </p>
            </div>
          )}
        </div>
        {avatarMessage && (
          <p className="mt-3 text-sm font-medium text-green-700">{avatarMessage}</p>
        )}
        {avatarError && <p className="mt-3 text-sm text-red-600">{avatarError}</p>}
      </section>

      <section className="mt-8 rounded-2xl bg-[#faf4f5] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-primary">Your name</h2>
        <p className="mt-1 text-sm text-neutral-600">
          This is the name other people see on recipes and your public kitchen.
        </p>
        <form className="mt-6" onSubmit={saveName}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="settings-first-name">
                First name
              </label>
              <input
                id="settings-first-name"
                className={fieldClass}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                autoComplete="given-name"
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="settings-last-name">
                Last name
              </label>
              <input
                id="settings-last-name"
                className={fieldClass}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                autoComplete="family-name"
              />
            </div>
          </div>
          <div className="mt-4">
            <p className={labelClass}>Email</p>
            <p className="rounded-lg border-2 border-neutral-200 bg-white px-4 py-3 text-neutral-600">
              {user.email}
            </p>
          </div>
          <button
            type="submit"
            className="mt-6 rounded-full bg-secondary px-6 py-3 font-semibold text-primary hover:brightness-110 disabled:opacity-60"
            disabled={nameLoading}
          >
            {nameLoading ? "Saving..." : "Save name"}
          </button>
          {nameMessage && (
            <p className="mt-3 text-sm font-medium text-green-700">{nameMessage}</p>
          )}
          {nameError && <p className="mt-3 text-sm text-red-600">{nameError}</p>}
        </form>
      </section>

      <section className="mt-8 rounded-2xl bg-[#faf4f5] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-primary">Password</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Enter your current password to set a new one.
        </p>
        <form className="mt-6" onSubmit={savePassword}>
          <div className="mb-4">
            <label className={labelClass} htmlFor="settings-current-password">
              Current password
            </label>
            <input
              id="settings-current-password"
              className={fieldClass}
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div className="mb-4">
            <label className={labelClass} htmlFor="settings-new-password">
              New password
            </label>
            <input
              id="settings-new-password"
              className={fieldClass}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
          <div className="mb-2">
            <label className={labelClass} htmlFor="settings-confirm-password">
              Confirm new password
            </label>
            <input
              id="settings-confirm-password"
              className={fieldClass}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
          <button
            type="submit"
            className="mt-6 rounded-full bg-secondary px-6 py-3 font-semibold text-primary hover:brightness-110 disabled:opacity-60"
            disabled={passwordLoading}
          >
            {passwordLoading ? "Saving..." : "Update password"}
          </button>
          {passwordMessage && (
            <p className="mt-3 text-sm font-medium text-green-700">{passwordMessage}</p>
          )}
          {passwordError && (
            <p className="mt-3 text-sm text-red-600">{passwordError}</p>
          )}
        </form>
      </section>

      <p className="mt-8 text-center text-sm text-neutral-600">
        <Link href="/profile" className="font-semibold text-secondary">
          Back to your kitchen
        </Link>
      </p>
    </div>
  );
}
