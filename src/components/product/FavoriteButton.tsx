'use client';

import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFavoriteIds, useFavoritesStore } from '@/stores/favorites-store';

interface FavoriteButtonProps {
  productId: string;
  className?: string;
}

export function FavoriteButton({ productId, className }: FavoriteButtonProps) {
  const isFavorite = useFavoriteIds().includes(productId);
  const toggle = useFavoritesStore((s) => s.toggle);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-label={isFavorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
      aria-pressed={isFavorite}
      className={cn(
        'flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-transform hover:scale-110',
        className
      )}
    >
      <Heart className={cn('w-5 h-5 text-gold', isFavorite && 'fill-gold')} strokeWidth={1.75} />
    </button>
  );
}
