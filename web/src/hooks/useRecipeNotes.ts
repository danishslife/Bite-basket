"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { RecipeNote } from "@/types";

export function useRecipeNotes(recipeId: string) {
  const { user, loading: authLoading } = useAuth();
  const signedIn = !!user;
  const [notes, setNotes] = useState<RecipeNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
      return;
    }
    if (!signedIn) {
      setNotes([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get<{ notes: RecipeNote[] }>(
          `/recipes/${recipeId}/notes`,
        );
        if (!cancelled) setNotes(data.notes ?? []);
      } catch {
        if (!cancelled) setError("Could not load your notes.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [recipeId, signedIn, authLoading]);

  const addNote = useCallback(
    async (body: string) => {
      const text = body.trim();
      if (!text) return;
      setAdding(true);
      setError("");
      try {
        const { data } = await api.post<RecipeNote>(
          `/recipes/${recipeId}/notes`,
          { body: text },
        );
        setNotes((prev) => [data, ...prev]);
      } catch {
        setError("Could not save that note.");
        throw new Error("Could not save that note.");
      } finally {
        setAdding(false);
      }
    },
    [recipeId],
  );

  const updateNote = useCallback(
    async (id: string, body: string) => {
      const text = body.trim();
      if (!text) return;
      setSavingId(id);
      setError("");
      try {
        const { data } = await api.put<RecipeNote>(
          `/recipes/${recipeId}/notes/${id}`,
          { body: text },
        );
        setNotes((prev) => prev.map((note) => (note._id === id ? data : note)));
      } catch {
        setError("Could not update that note.");
        throw new Error("Could not update that note.");
      } finally {
        setSavingId(null);
      }
    },
    [recipeId],
  );

  const deleteNote = useCallback(
    async (id: string) => {
      setSavingId(id);
      setError("");
      try {
        await api.delete(`/recipes/${recipeId}/notes/${id}`);
        setNotes((prev) => prev.filter((note) => note._id !== id));
      } catch {
        setError("Could not delete that note.");
      } finally {
        setSavingId(null);
      }
    },
    [recipeId],
  );

  return {
    signedIn,
    notes,
    loading,
    error,
    adding,
    savingId,
    addNote,
    updateNote,
    deleteNote,
  };
}
