import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Star } from 'lucide-react';
import { prewarmAnimeStream } from '../utils/streamPreloader';

export default function AnimeCard({ anime }) {
  if (!anime) return null;

  const title = anime.title?.english || anime.title?.romaji;
  // Use 'large' (~30KB) instead of 'extraLarge' (~600KB) for grid cards to speed up image loading 10x
  const image = anime.coverImage?.large || anime.coverImage?.medium || anime.coverImage?.extraLarge;
  const score = anime.averageScore;
  const genres = anime.genres?.slice(0, 2) || [];

  const handleWarm = () => {
    prewarmAnimeStream();
    // Speculatively preload the route chunks for instant 0ms navigation
    import('../pages/Details').catch(() => {});
    import('../pages/Watch').catch(() => {});
  };

  return (
    <div
      className="group relative bg-[#0d0d0d] border border-zinc-800/80 rounded-xl overflow-hidden shadow-lg hover:-translate-y-1 hover:border-zinc-600 transition-all duration-300"
      onMouseEnter={handleWarm}
      onTouchStart={handleWarm}
    >
      <div className="relative aspect-[3/4.2] overflow-hidden bg-zinc-950">
        <Link to={`/details/${anime.id}`} className="block w-full h-full">
          <img
            src={image}
            alt={title}
            loading="lazy"
            decoding="async"
            width="230"
            height="322"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Score Badge */}
        {score && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md text-[11px] font-bold text-white flex items-center gap-1 border border-zinc-700 pointer-events-none">
            <Star className="w-3 h-3 fill-current text-white" />
            {score}%
          </div>
        )}

        {/* Format / Episodes Badge */}
        {(anime.episodes || anime.nextAiringEpisode?.episode) && (
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-zinc-800 text-[10px] font-extrabold text-zinc-200 uppercase tracking-wider border border-zinc-700 shadow pointer-events-none">
            {anime.episodes ? `${anime.episodes} EP` : `EP ${anime.nextAiringEpisode.episode - 1}`}
          </div>
        )}

        {/* Overlay Play Button */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto">
          <Link
            to={`/watch/${anime.id}`}
            className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center shadow-xl shadow-black transform scale-90 group-hover:scale-100 transition duration-300 hover:bg-zinc-200"
            title="Watch Now"
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </Link>
        </div>
      </div>

      {/* Info Body */}
      <div className="p-3">
        <Link
          to={`/details/${anime.id}`}
          className="text-xs sm:text-sm font-bold text-zinc-200 hover:text-white line-clamp-2 transition"
          title={title}
        >
          {title}
        </Link>
        <div className="flex flex-wrap gap-1 mt-2">
          {genres.map((g) => (
            <span
              key={g}
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400"
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
