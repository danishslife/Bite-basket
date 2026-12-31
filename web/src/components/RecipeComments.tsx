"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { CookAvatar } from "@/components/CookAvatar";
import type { RecipeComment } from "@/types";

export function RecipeComments({
  recipeId,
  recipeOwnerId,
}: {
  recipeId: string;
  recipeOwnerId?: string;
}) {
  const { user } = useAuth();
  const [comments, setComments] = useState<RecipeComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get<{ comments: RecipeComment[] }>(
          `/recipes/${recipeId}/comments`,
        );
        if (!cancelled) setComments(data.comments ?? []);
      } catch {
        if (!cancelled) setError("Could not load comments.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [recipeId]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    setPosting(true);
    setError("");
    try {
      const { data } = await api.post<RecipeComment>(
        `/recipes/${recipeId}/comments`,
        { body: text },
      );
      setComments((prev) => [data, ...prev]);
      setBody("");
    } catch {
      setError("Could not post your comment.");
    } finally {
      setPosting(false);
    }
  };

  const remove = async (id: string) => {
    setDeletingId(id);
    setError("");
    try {
      await api.delete(`/recipes/${recipeId}/comments/${id}`);
      setComments((prev) => prev.filter((c) => c._id !== id));
    } catch {
      setError("Could not delete that comment.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="no-print mt-10 rounded-2xl border border-neutral-200 p-6">
      <h2 className="mb-4 border-b-2 border-secondary pb-2 text-xl font-semibold text-primary">
        Comments
        {!loading && (
          <span className="ml-2 text-sm font-normal text-neutral-500">
            {comments.length}
          </span>
        )}
        <span className="ml-2 align-middle text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Public
        </span>
      </h2>

      {user ? (
        <form onSubmit={submit} className="mb-6">
          <label htmlFor="recipe-comment" className="sr-only">
            Write a comment
          </label>
          <textarea
            id="recipe-comment"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="How did it turn out?"
            className="w-full rounded-lg border-2 border-neutral-200 px-4 py-3 outline-none focus:border-secondary"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-neutral-500">{body.length}/500</span>
            <button
              type="submit"
              disabled={posting || !body.trim()}
              className="rounded-full bg-secondary px-5 py-2 text-sm font-semibold text-primary disabled:opacity-60"
            >
              {posting ? "Posting…" : "Post comment"}
            </button>
          </div>
        </form>
      ) : (
        <p className="mb-6 text-sm text-neutral-600">
          <Link href="/login" className="font-semibold text-secondary underline">
            Sign in
          </Link>{" "}
          to leave a comment.
        </p>
      )}

      {error && <p className="mb-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-neutral-600">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="text-neutral-600">No comments yet — be the first.</p>
      ) : (
        <ul className="space-y-5">
          {comments.map((comment) => {
            const author = comment.user;
            const authorName = author?.name ?? "Cook";
            const canDelete =
              !!user &&
              (author?._id === user._id || user._id === recipeOwnerId);
            return (
              <li key={comment._id} className="flex gap-3">
                <CookAvatar
                  name={authorName}
                  avatar={author?.avatar}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    {author?._id ? (
                    <Link
                      href={`/chefs/${author._id}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      {authorName}
                    </Link>
                    ) : (
                      <span className="font-semibold text-primary">{authorName}</span>
                    )}
                    <span className="ml-2 text-neutral-500">
                      {formatCommentDate(comment.createdAt)}
                    </span>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-neutral-800">
                    {comment.body}
                  </p>
                  {canDelete && (
                    <button
                      type="button"
                      className="mt-1 text-xs font-semibold text-red-700 hover:underline disabled:opacity-60"
                      disabled={deletingId === comment._id}
                      onClick={() => remove(comment._id)}
                    >
                      {deletingId === comment._id ? "Deleting…" : "Delete"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function formatCommentDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
