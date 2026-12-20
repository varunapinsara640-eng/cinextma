"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export interface CustomMovie {
  id: number;
  title: string;
  original_title?: string | null;
  overview?: string | null;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string | null;
  vote_average?: number;
  runtime?: number | null;
  genres?: { id: number; name: string }[];
  stream_url: string;
  created_at?: string;
}

function normalizeStreamUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1&playsinline=1`;
  }
  if (url.includes("filemoon") && url.includes("/d/")) {
    return url.replace("/d/", "/e/");
  }
  return url;
}

export async function getCustomMovies(): Promise<CustomMovie[]> {
  const supabase: any = await createClient();
  const { data, error } = await supabase
    .from("custom_movies" as any)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching custom movies:", error);
    return [];
  }
  return (data as CustomMovie[]) || [];
}

export async function getCustomMovieById(id: number): Promise<CustomMovie | null> {
  const supabase: any = await createClient();
  const { data, error } = await supabase
    .from("custom_movies" as any)
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as CustomMovie;
}

export async function saveCustomMovie(movie: Omit<CustomMovie, "created_at">) {
  const supabase: any = await createClient();
  const normalizedUrl = normalizeStreamUrl(movie.stream_url);

  const { error } = await supabase.from("custom_movies" as any).upsert(
    {
      id: movie.id,
      title: movie.title,
      original_title: movie.original_title ?? movie.title,
      overview: movie.overview ?? "",
      poster_path: movie.poster_path ?? null,
      backdrop_path: movie.backdrop_path ?? null,
      release_date: movie.release_date ?? null,
      vote_average: movie.vote_average ?? 0,
      runtime: movie.runtime ?? null,
      genres: movie.genres ?? [],
      stream_url: normalizedUrl,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/movie/${movie.id}`);
  revalidatePath(`/movie/${movie.id}/player`);
  return { success: true };
}

export async function deleteCustomMovie(id: number) {
  const supabase: any = await createClient();
  const { error } = await supabase.from("custom_movies" as any).delete().eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true };
}
