import { useStore } from '../stores/StoreContext';

/**
 * Custom hook for favourites management
 * 
 * Usage:
 * const { favourites, toggleFavourite, isFavourited } = useFavourites();
 */
export const useFavourites = () => {
  const store = useStore();

  return {
    favourites: store.favourites,
    toggleFavourite: store.toggleFavourite,
    isFavourited: store.isFavourited,
  };
};

