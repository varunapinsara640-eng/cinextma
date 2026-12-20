import Link from "next/link";
import { getCustomMovies } from "@/actions/custom-movies";
import { Card, CardBody } from "@heroui/react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const movies = await getCustomMovies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-bold">Available Movies</h1>
        <Link href="/admin" className="text-sm font-medium text-primary hover:underline">
          + Admin Panel
        </Link>
      </div>

      {movies.length === 0 ? (
        <div className="rounded-xl border border-default-200 p-12 text-center space-y-2">
          <p className="text-lg font-medium">No movies added yet.</p>
          <p className="text-sm text-default-500">
            Go to{" "}
            <Link href="/admin" className="text-primary underline">
              Admin Panel
            </Link>{" "}
            to add your first movie.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {movies.map((movie) => (
            <Link key={movie.id} href={`/movie/${movie.id}`} prefetch={true}>
              <Card isPressable className="w-full h-full hover:scale-[1.02] transition">
                <div className="relative aspect-[2/3] w-full overflow-hidden">
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                      alt={movie.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-default-100 text-xs text-default-400">
                      No Poster
                    </div>
                  )}
                </div>
                <CardBody className="p-3">
                  <h2 className="text-sm font-semibold line-clamp-1">{movie.title}</h2>
                  <p className="text-xs text-default-500 mt-0.5">
                    {movie.release_date?.slice(0, 4) || "N/A"} • ⭐{" "}
                    {Number(movie.vote_average || 0).toFixed(1)}
                  </p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
