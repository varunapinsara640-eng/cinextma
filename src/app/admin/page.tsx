"use client";

import React, { useEffect, useState } from "react";
import { Button, Card, CardBody, Input, Spinner, Divider, Chip } from "@heroui/react";
import {
  CustomMovie,
  deleteCustomMovie,
  getCustomMovies,
  saveCustomMovie,
} from "@/actions/custom-movies";

interface TMDBSearchResult {
  id: number;
  title: string;
  original_title?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average?: number;
}

export default function AdminPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TMDBSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<TMDBSearchResult | null>(null);
  const [streamUrl, setStreamUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [savedMovies, setSavedMovies] = useState<CustomMovie[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const loadSaved = async () => {
    setLoadingList(true);
    const data = await getCustomMovies();
    setSavedMovies(data);
    setLoadingList(false);
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setMessage(null);
    try {
      const res = await fetch(
        `/api/tmdb/search/movie?query=${encodeURIComponent(query.trim())}&language=en-US&page=1`
      );
      const data = await res.json();
      setResults(data.results || []);
    } catch {
      setMessage({ type: "err", text: "TMDB search error." });
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !streamUrl.trim()) {
      setMessage({ type: "err", text: "Film ekak thorala Stream URL eka danna." });
      return;
    }
    setSaving(true);
    setMessage(null);

    const res = await saveCustomMovie({
      id: selected.id,
      title: selected.title,
      original_title: selected.original_title,
      overview: selected.overview,
      poster_path: selected.poster_path,
      backdrop_path: selected.backdrop_path,
      release_date: selected.release_date,
      vote_average: selected.vote_average,
      stream_url: streamUrl.trim(),
    });

    setSaving(false);
    if (res.success) {
      setMessage({ type: "ok", text: `"${selected.title}" add kala!` });
      setSelected(null);
      setStreamUrl("");
      setQuery("");
      setResults([]);
      loadSaved();
    } else {
      setMessage({ type: "err", text: res.error || "Save error." });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete karannada?")) return;
    const res = await deleteCustomMovie(id);
    if (res.success) loadSaved();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Panel - Add Movies</h1>
        <p className="text-default-500 mt-1">
          TMDB eken film eka search karala FileMoon / YouTube link eka danna.
        </p>
      </div>

      {message && (
        <Card className={message.type === "ok" ? "bg-success-50 border border-success" : "bg-danger-50 border border-danger"}>
          <CardBody className="py-3 text-sm font-medium">{message.text}</CardBody>
        </Card>
      )}

      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-lg font-semibold">1. Search Film (TMDB)</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Avengers, Interstellar, Inception..."
              value={query}
              onValueChange={setQuery}
              variant="bordered"
            />
            <Button type="submit" color="primary" isLoading={searching}>
              Search
            </Button>
          </form>

          {results.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
              {results.slice(0, 10).map((movie) => (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => {
                    setSelected(movie);
                    setMessage(null);
                  }}
                  className={`text-left rounded-xl overflow-hidden border transition ${
                    selected?.id === movie.id
                      ? "border-primary ring-2 ring-primary"
                      : "border-default-200 hover:border-primary"
                  }`}
                >
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                      alt={movie.title}
                      loading="lazy"
                      className="w-full h-44 object-cover"
                    />
                  ) : (
                    <div className="w-full h-44 bg-default-100 flex items-center justify-center text-xs text-default-400">
                      No Poster
                    </div>
                  )}
                  <div className="p-2">
                    <p className="text-xs font-semibold line-clamp-1">{movie.title}</p>
                    <p className="text-[11px] text-default-500">
                      {movie.release_date?.slice(0, 4) || "N/A"} • ⭐ {movie.vote_average?.toFixed(1) || "0.0"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {selected && (
        <Card className="border-2 border-primary">
          <CardBody className="space-y-4">
            <h2 className="text-lg font-semibold">2. Add Stream Link</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              {selected.poster_path && (
                <img
                  src={`https://image.tmdb.org/t/p/w300${selected.poster_path}`}
                  alt={selected.title}
                  className="w-28 h-40 object-cover rounded-lg"
                />
              )}
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold">{selected.title}</h3>
                  <Chip size="sm" color="warning" variant="flat">
                    TMDB #{selected.id}
                  </Chip>
                </div>
                <p className="text-sm text-default-500 line-clamp-3">
                  {selected.overview || "No description"}
                </p>
                <form onSubmit={handleSubmit} className="space-y-3 pt-2">
                  <Input
                    label="Stream URL (FileMoon / YouTube)"
                    placeholder="https://filemoon.sx/e/xxxxx"
                    value={streamUrl}
                    onValueChange={setStreamUrl}
                    variant="bordered"
                    isRequired
                  />
                  <div className="flex gap-2">
                    <Button type="submit" color="success" isLoading={saving}>
                      Submit & Save Film
                    </Button>
                    <Button variant="flat" onPress={() => setSelected(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <Divider />

      <div className="space-y-4">
        <h2 className="text-xl font-bold">Saved Movies ({savedMovies.length})</h2>
        {loadingList ? (
          <Spinner />
        ) : savedMovies.length === 0 ? (
          <p className="text-default-500 text-sm">No movies added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedMovies.map((m) => (
              <Card key={m.id}>
                <CardBody className="flex flex-row gap-3 items-center">
                  {m.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w200${m.poster_path}`}
                      alt={m.title}
                      loading="lazy"
                      className="w-16 h-24 object-cover rounded-md shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-24 bg-default-100 rounded-md shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{m.title}</p>
                    <p className="text-xs text-default-500">
                      {m.release_date?.slice(0, 4)} • ⭐ {Number(m.vote_average || 0).toFixed(1)}
                    </p>
                    <p className="text-xs text-primary truncate mt-1">{m.stream_url}</p>
                  </div>
                  <Button size="sm" color="danger" variant="flat" onPress={() => handleDelete(m.id)}>
                    Delete
                  </Button>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
