import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FavoritesStore {
  ids: string[];
  toggle: (productId: string) => void;
}

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (productId) =>
        set((state) => ({
          ids: state.ids.includes(productId)
            ? state.ids.filter((id) => id !== productId)
            : [...state.ids, productId],
        })),
    }),
    { name: 'susetti-favorites' }
  )
);

const noopSubscribe = () => () => {};

export function useFavoriteIds(): string[] {
  const ids = useFavoritesStore((s) => s.ids);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return hydrated ? ids : [];
}
