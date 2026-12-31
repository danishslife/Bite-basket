"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import type { RecipeNote } from "@/types";

const MAX_LENGTH = 400;

export function RecipeNotes({
  notes,
  loading,
  error,
  signedIn,
  adding,
  savingId,
  onAdd,
  onUpdate,
  onDelete,
}: {
  notes: RecipeNote[];
  loading: boolean;
  error: string;
  signedIn: boolean;
  adding: boolean;
  savingId: string | null;
  onAdd: (body: string) => Promise<void>;
  onUpdate: (id: string, body: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    try {
      await onAdd(text);
      setDraft("");
    } catch {
      // error is surfaced by the parent hook
    }
  };

  const saveEdit = async (id: string) => {
    const text = editDraft.trim();
    if (!text) return;
    try {
      await onUpdate(id, text);
      setEditingId(null);
      setEditDraft("");
    } catch {
      // error is surfaced by the parent hook
    }
  };

  return (
    <section className="mt-10 rounded-2xl bg-light-pink p-6">
      <h2 className="mb-1 border-b-2 border-secondary pb-2 text-xl font-semibold text-primary">
        Your notes
        {!loading && signedIn && (
          <span className="ml-2 text-sm font-normal text-neutral-500">
            {notes.length}
          </span>
        )}
        <span className="ml-2 align-middle text-xs font-semibold uppercase tracking-wide text-secondary">
          Private
        </span>
      </h2>
      <p className="mt-2 mb-4 text-sm text-neutral-600">
        Tweaks for next time — only you can see these. They stay on this recipe
        after you cook it again.
      </p>

      {signedIn ? (
        <form onSubmit={submit} className="no-print mb-6">
          <label htmlFor="recipe-note" className="sr-only">
            Write a private note
          </label>
          <textarea
            id="recipe-note"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MAX_LENGTH}
            rows={3}
            placeholder="use less salt, kids liked this, swap yogurt for sour cream…"
            className="w-full rounded-lg border-2 border-neutral-200 bg-white px-4 py-3 outline-none focus:border-secondary"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-neutral-500">
              {draft.length}/{MAX_LENGTH}
            </span>
            <button
              type="submit"
              disabled={adding || !draft.trim()}
              className="rounded-full bg-secondary px-5 py-2 text-sm font-semibold text-primary disabled:opacity-60"
            >
              {adding ? "Saving…" : "Save note"}
            </button>
          </div>
        </form>
      ) : (
        <p className="no-print mb-6 text-sm text-neutral-600">
          <Link href="/login" className="font-semibold text-secondary underline">
            Sign in
          </Link>{" "}
          to keep private notes on this recipe.
        </p>
      )}

      {error && <p className="mb-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-neutral-600">Loading your notes…</p>
      ) : notes.length === 0 ? (
        signedIn ? (
          <p className="text-neutral-600">
            No notes yet. Add one after you cook — it will still be here next
            time.
          </p>
        ) : null
      ) : (
        <ul className="space-y-4">
          {notes.map((note) => {
            const editing = editingId === note._id;
            return (
              <li
                key={note._id}
                className="rounded-xl border border-neutral-200 bg-white p-4"
              >
                {editing ? (
                  <>
                    <label htmlFor={`edit-note-${note._id}`} className="sr-only">
                      Edit note
                    </label>
                    <textarea
                      id={`edit-note-${note._id}`}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      maxLength={MAX_LENGTH}
                      rows={3}
                      className="w-full rounded-lg border-2 border-neutral-200 px-3 py-2 outline-none focus:border-secondary"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        className="rounded-full bg-secondary px-4 py-1.5 text-sm font-semibold text-primary disabled:opacity-60"
                        disabled={savingId === note._id || !editDraft.trim()}
                        onClick={() => saveEdit(note._id)}
                      >
                        {savingId === note._id ? "Saving…" : "Save"}
                      </button>
                      <button
                        type="button"
                        className="text-sm font-semibold text-neutral-600 hover:underline"
                        onClick={() => {
                          setEditingId(null);
                          setEditDraft("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="whitespace-pre-wrap text-neutral-800">
                      {note.body}
                    </p>
                    <p className="mt-2 text-xs text-neutral-500">
                      {formatNoteDate(note.updatedAt || note.createdAt)}
                    </p>
                    <div className="no-print mt-2 flex gap-3">
                      <button
                        type="button"
                        className="text-xs font-semibold text-secondary hover:underline"
                        onClick={() => {
                          setEditingId(note._id);
                          setEditDraft(note.body);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-60"
                        disabled={savingId === note._id}
                        onClick={() => onDelete(note._id)}
                      >
                        {savingId === note._id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function formatNoteDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
